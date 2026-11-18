import logging
import mimetypes
import uuid
from pathlib import PurePosixPath

from django.conf import settings
from django.core.files.storage import default_storage
from django.core.exceptions import SuspiciousFileOperation
from django.http import FileResponse
from django.shortcuts import render
from django.urls import reverse
from PIL import Image, UnidentifiedImageError
from rest_framework import status
from rest_framework.generics import get_object_or_404
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from accounts.permissions import (
    RequireFullyVerified,
    RequireVerifiedEmail,
    email_not_verified_response,
)

from .models import ConcernReport, Match, MatchProposal, Registration
from .serializers import (
    ConcernReportSerializer,
    MatchProposalSerializer,
    RegistrationCreatedSerializer,
    RegistrationCreateSerializer,
    RegistrationStatusSerializer,
    StatusCheckSerializer,
)


def _current_registration_for(user):
    """Return the newest registration shown to the signed-in user.

    Owners can have multiple rows because a withdrawn family may register
    again. Keep status, withdrawal, and concern reports pointed at the same
    row instead of relying on a single-object lookup.
    """
    return Registration.objects.filter(owner=user).order_by("-created_at", "-pk").first()


class RegistrationCreateView(APIView):
    """POST /api/registrations/ — requires login and stores the owner."""

    permission_classes = [IsAuthenticated, RequireVerifiedEmail]

    def post(self, request):
        serializer = RegistrationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        registration = serializer.save(owner=request.user)
        if _should_auto_approve_registration(request.user, registration):
            registration.verification_status = Registration.VerificationStatus.VERIFIED
            registration.save()
        return Response(
            RegistrationCreatedSerializer(registration).data,
            status=status.HTTP_201_CREATED,
        )


def _should_auto_approve_registration(user, registration):
    """Apply the configured approval policy to a submitted registration."""
    mode = getattr(settings, "REGISTRATION_APPROVAL_MODE", "manual")
    if mode == "manual" or not user.email_verified:
        return False
    if mode == "auto":
        return True
    if mode == "hybrid":
        required_fields = (
            "guardian_name",
            "guardian_relation_to_candidate",
            "guardian_phone",
            "candidate_full_name",
            "candidate_gender",
            "candidate_dob",
            "consent_choice",
            "consent_own_words",
        )
        complete = all(getattr(registration, field, None) for field in required_fields)
        return complete and not (user.risk_flags or [])
    return False


class CandidatePhotoUploadView(APIView):
    """POST /api/registrations/photo/ — multipart field `photo`.

    Stores an optional candidate photo under MEDIA_ROOT and returns its URL so
    the browser can attach it to the (JSON) registration POST as
    `candidate_photo`. The file is never served publicly: the match-proposal
    contact endpoint is the only reader, and it only returns the *other*
    family's photo once a proposal exists between the two registrations.
    """

    permission_classes = [IsAuthenticated, RequireVerifiedEmail]

    # Mirrors the frontend guard in RegistrationFlow.tsx (ACCEPTED_PHOTO_TYPES /
    # MAX_PHOTO_BYTES) so an oversized or wrong-typed file is rejected server-side.
    MAX_PHOTO_BYTES = 5 * 1024 * 1024
    ALLOWED_PHOTO_TYPES = {"image/jpeg": ".jpg", "image/png": ".png"}

    def post(self, request):
        upload = request.FILES.get("photo")
        if upload is None:
            return Response(
                {"detail": "No photo was uploaded."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        ext = self.ALLOWED_PHOTO_TYPES.get(upload.content_type)
        if ext is None:
            return Response(
                {"detail": "Only JPG and PNG images are supported."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if upload.size > self.MAX_PHOTO_BYTES:
            return Response(
                {"detail": "That photo is larger than 5MB."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # Content-Type is client-supplied; confirm the bytes really decode as
        # an image before we store anything.
        try:
            Image.open(upload).verify()
        except (UnidentifiedImageError, OSError):
            return Response(
                {"detail": "That file is not a valid image."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        upload.seek(0)
        saved_name = default_storage.save(
            f"candidate_photos/{uuid.uuid4().hex}{ext}", upload
        )
        # FileSystemStorage joins with os.sep; normalize for URLs on Windows.
        saved_name = saved_name.replace("\\", "/")
        return Response(
            {"photo_url": f"{settings.MEDIA_URL}{saved_name}"},
            status=status.HTTP_201_CREATED,
        )


class MyRegistrationStatusView(APIView):
    """GET /api/registrations/me/status/ — uses the authenticated owner."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        registration = _current_registration_for(request.user)
        if not request.user.email_verified:
            payload = {
                "email_verified": False,
                "registration": None,
                "matches": [],
            }
            if registration is not None:
                payload.update(RegistrationStatusSerializer(registration).data)
            return Response(payload)
        if registration is None:
            return Response(status=status.HTTP_404_NOT_FOUND)
        data = RegistrationStatusSerializer(registration).data
        data["email_verified"] = True
        return Response(data)


class MyRegistrationWithdrawView(APIView):
    permission_classes = [IsAuthenticated, RequireVerifiedEmail]

    """POST /api/registrations/me/withdraw/ — optional body {"reason": "..."}.

    Idempotent: withdrawing an already-withdrawn registration succeeds
    (updating the stored reason when one is supplied) instead of 404ing,
    so retries and double-clicks are safe.
    """

    def post(self, request):
        registration = _current_registration_for(request.user)
        if registration is None:
            return Response(status=status.HTTP_404_NOT_FOUND)
        reason = (request.data.get("reason") or "").strip()[:200]
        if registration.withdrawn:
            if reason and reason != registration.withdrawn_reason:
                registration.withdrawn_reason = reason
                registration.save(update_fields=["withdrawn_reason"])
            return Response(status=status.HTTP_204_NO_CONTENT)
        registration.withdrawn = True
        from django.utils import timezone
        registration.withdrawn_at = timezone.now()
        registration.withdrawn_reason = reason
        registration.save(
            update_fields=["withdrawn", "withdrawn_at", "withdrawn_reason"]
        )
        _cancel_active_proposals(registration)
        return Response(status=status.HTTP_204_NO_CONTENT)


def _cancel_active_proposals(registration: Registration) -> None:
    """Decline every proposal that isn't fully resolved, mirroring the
    decline onto the paired row so the other family's card disappears too.
    Engine Match rows are history/logs and are left intact."""
    proposals = MatchProposal.objects.filter(registration=registration).exclude(
        your_response=MatchProposal.PartyResponse.DECLINED
    ).exclude(
        other_response=MatchProposal.PartyResponse.DECLINED
    )
    for proposal in proposals:
        proposal.your_response = MatchProposal.PartyResponse.DECLINED
        proposal.save(update_fields=["your_response"])
        if proposal.paired_proposal_id:
            paired = proposal.paired_proposal
            paired.other_response = MatchProposal.PartyResponse.DECLINED
            paired.save(update_fields=["other_response"])


class MatchProposalDetailView(APIView):
    """GET /api/match-proposals/<id>/ — powers MatchProposalScreen.tsx on load."""

    # Full gate: this is where contact details (incl. phone) get revealed.
    permission_classes = [IsAuthenticated, RequireFullyVerified]

    def get(self, request, pk):
        proposal = get_object_or_404(MatchProposal, pk=pk)
        if proposal.registration.owner_id != request.user.id:
            return Response(status=status.HTTP_403_FORBIDDEN)
        return Response(MatchProposalSerializer(proposal).data)


class MatchProposalContactView(APIView):
    """GET /api/match-proposals/<id>/contact/ — minimal contact payload.

    Returns {"photo_url", "email", "phone"} for the matched candidate, only
    when (a) the caller is authenticated, (b) the caller's own registration
    is Verified, and (c) the proposal was made to them. Otherwise 403/404.

    Like the proposal serializer, contact details are empty strings until
    both families have accepted — the view never invents them.
    """

    permission_classes = [RequireFullyVerified]

    def get(self, request, pk):
        proposal = get_object_or_404(MatchProposal, pk=pk)
        if proposal.registration.owner_id != request.user.id:
            return Response(status=status.HTTP_403_FORBIDDEN)
        if (
            proposal.registration.verification_status
            != Registration.VerificationStatus.VERIFIED
        ):
            return Response(status=status.HTTP_403_FORBIDDEN)
        candidate = None
        if proposal.paired_proposal_id:
            candidate = proposal.paired_proposal.registration
        photo_url = (candidate.candidate_photo if candidate else "") or ""
        if photo_url.startswith(settings.MEDIA_URL):
            photo_url = reverse("match-proposal-photo", kwargs={"pk": proposal.pk})
        contacts_released = proposal.state == "both_accepted"
        return Response(
            {
                "photo_url": photo_url,
                "email": (proposal.contact_email or "") if contacts_released else "",
                "phone": (proposal.contact_phone or "") if contacts_released else "",
            }
        )


class MatchProposalPhotoView(APIView):
    """Serve uploaded match photos only to the verified owner of a proposal."""

    permission_classes = [RequireFullyVerified]

    def get(self, request, pk):
        proposal = get_object_or_404(MatchProposal, pk=pk)
        if proposal.registration.owner_id != request.user.id:
            return Response(status=status.HTTP_403_FORBIDDEN)
        if proposal.registration.verification_status != Registration.VerificationStatus.VERIFIED:
            return Response(status=status.HTTP_403_FORBIDDEN)
        if not proposal.paired_proposal_id:
            return Response(status=status.HTTP_404_NOT_FOUND)

        stored_photo = proposal.paired_proposal.registration.candidate_photo or ""
        if not stored_photo.startswith(settings.MEDIA_URL):
            return Response(status=status.HTTP_404_NOT_FOUND)
        storage_name = stored_photo[len(settings.MEDIA_URL):].lstrip("/")
        if (
            not storage_name
            or "\\" in storage_name
            or ".." in PurePosixPath(storage_name).parts
        ):
            return Response(status=status.HTTP_404_NOT_FOUND)
        try:
            photo = default_storage.open(storage_name, "rb")
        except (FileNotFoundError, OSError, ValueError, SuspiciousFileOperation):
            return Response(status=status.HTTP_404_NOT_FOUND)

        content_type = mimetypes.guess_type(storage_name)[0] or "application/octet-stream"
        response = FileResponse(photo, content_type=content_type)
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response


class MatchProposalRespondView(APIView):
    """
    POST /api/match-proposals/<id>/respond/
    Body: {"action": "accept"} or {"action": "decline"}
    """

    # Full gate: accepting can reveal contact details on both_accepted.
    permission_classes = [IsAuthenticated, RequireFullyVerified]

    def post(self, request, pk):
        proposal = get_object_or_404(MatchProposal, pk=pk)
        if proposal.registration.owner_id != request.user.id:
            return Response(status=status.HTTP_403_FORBIDDEN)
        action = request.data.get("action")

        if action not in ("accept", "decline"):
            return Response(
                {"detail": "action must be 'accept' or 'decline'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_value = (
            MatchProposal.PartyResponse.ACCEPTED
            if action == "accept"
            else MatchProposal.PartyResponse.DECLINED
        )
        proposal.your_response = new_value
        proposal.save(update_fields=["your_response"])

        # Automated matches create two linked rows (one per family) — mirror
        # this response onto the other family's row so both sides' `state`
        # stay in sync. Manually created proposals may not have a pair yet.
        if proposal.paired_proposal_id:
            paired = proposal.paired_proposal
            paired.other_response = new_value
            paired.save(update_fields=["other_response"])

            # Once both sides have genuinely accepted, reveal contact details.
            # Each side sees the other family's current guardian contact.
            if proposal.state == "both_accepted":
                _reveal_contact(proposal, source=paired.registration)
                _reveal_contact(paired, source=proposal.registration)

        return Response(MatchProposalSerializer(proposal).data)


def _reveal_contact(proposal: MatchProposal, source: Registration):
    proposal.contact_guardian_name = source.guardian_name
    proposal.contact_phone = source.guardian_phone
    proposal.contact_email = source.guardian_email
    proposal.save(
        update_fields=["contact_guardian_name", "contact_phone", "contact_email"]
    )

class ConcernReportCreateView(APIView):
    """POST /api/concern-reports/ — attaches the authenticated user's registration."""

    permission_classes = [IsAuthenticated, RequireVerifiedEmail]

    def post(self, request):
        serializer = ConcernReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        registration = _current_registration_for(request.user)

        report = ConcernReport.objects.create(
            registration=registration,
            **serializer.validated_data,
        )
        return Response({"received": True}, status=status.HTTP_201_CREATED)


class StatusCheckView(APIView):
    """
    POST /api/status/check/ — unauthenticated status lookup by token.

    Returns a generic status payload without revealing whether the token
    itself is valid, to prevent token enumeration. Throttled to 5
    requests per token/IP per hour.
    """

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'status_check'
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StatusCheckSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"detail": "Token not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        token = serializer.validated_data['token']
        try:
            registration = Registration.objects.get(token=token)
        except Registration.DoesNotExist:
            logger = logging.getLogger(__name__)
            logger.warning(
                "Status check failed — token not found from IP %s",
                request.META.get('REMOTE_ADDR', 'unknown'),
            )
            return Response(
                {"detail": "Token not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Generic response — do not distinguish "wrong token" from
        # "token exists but not verified" to avoid leaking token validity.
        verified = registration.verification_status == Registration.VerificationStatus.VERIFIED
        matches = registration.match_proposals.exclude(
            your_response=MatchProposal.PartyResponse.DECLINED
        ).exclude(
            other_response=MatchProposal.PartyResponse.DECLINED
        )
        match_count = matches.count()
        match_found = match_count > 0

        if not verified:
            stage = "pending_verification"
        elif not match_found:
            stage = "verified_awaiting_match"
        else:
            stage = "matched"

        return Response(
            {
                "verified": verified,
                "match_found": match_found,
                "match_count": match_count,
                "stage": stage,
            },
            status=status.HTTP_200_OK,
        )

    def initialize_request(self, request, *args, **kwargs):
        response = super().initialize_request(request, *args, **kwargs)
        response['Cache-Control'] = 'no-store'
        return response
