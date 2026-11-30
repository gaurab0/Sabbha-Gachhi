import mimetypes
from pathlib import PurePosixPath

from django.conf import settings
from django.contrib import admin
from django.core.exceptions import SuspiciousFileOperation
from django.core.files.storage import default_storage
from django.http import FileResponse, Http404
from django.urls import path, reverse
from django.utils.html import format_html

from .models import ConcernReport, MatchAttemptLog, MatchProposal, Registration


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = [
        "photo_thumbnail",
        "reference",
        "candidate_full_name",
        "candidate_surname",
        "candidate_current_city",
        "verification_status",
        "withdrawn",
        "created_at",
    ]
    list_filter = ["verification_status", "candidate_gender", "withdrawn"]
    search_fields = [
        "candidate_full_name", "candidate_surname", "candidate_current_city",
    ]
    readonly_fields = [
        "reference", "created_at", "updated_at", "owner", "photo_preview",
    ]

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path(
                "<path:object_id>/photo-preview/",
                self.admin_site.admin_view(self.photo_file_view),
                name="registrations_registration_photo_preview",
            ),
        ]
        return custom_urls + urls

    def _photo_src(self, obj):
        photo = obj.candidate_photo
        if not photo:
            return ""

        # Keep uploaded media private: serve it through this staff-only admin
        # view instead of exposing MEDIA_ROOT through the web server.
        value = photo.url if hasattr(photo, "url") else str(photo)
        if value.startswith(settings.MEDIA_URL):
            return reverse(
                "admin:registrations_registration_photo_preview",
                args=[obj.pk],
            )
        return value

    @admin.display(description="Photo", ordering="candidate_photo")
    def photo_thumbnail(self, obj):
        src = self._photo_src(obj)
        if not src:
            return "No photo"
        return format_html(
            '<img src="{}" alt="Candidate photo" '
            'style="max-height:50px;max-width:50px;border-radius:6px;object-fit:cover;" />',
            src,
        )

    @admin.display(description="Candidate photo")
    def photo_preview(self, obj):
        src = self._photo_src(obj)
        if not src:
            return "No photo"
        return format_html(
            '<img src="{}" alt="Candidate photo" '
            'style="max-height:220px;border-radius:10px;object-fit:contain;" />',
            src,
        )

    def photo_file_view(self, request, object_id):
        registration = self.get_object(request, object_id)
        if registration is None or not self.has_view_permission(request, registration):
            raise Http404

        photo = registration.candidate_photo
        if not photo:
            raise Http404
        stored_photo = photo.url if hasattr(photo, "url") else str(photo)
        if not stored_photo.startswith(settings.MEDIA_URL):
            raise Http404
        storage_name = stored_photo[len(settings.MEDIA_URL):].lstrip("/")
        if (
            not storage_name
            or "\\" in storage_name
            or ".." in PurePosixPath(storage_name).parts
        ):
            raise Http404
        try:
            photo = default_storage.open(storage_name, "rb")
        except (FileNotFoundError, OSError, ValueError, SuspiciousFileOperation):
            raise Http404

        content_type = mimetypes.guess_type(storage_name)[0] or "application/octet-stream"
        response = FileResponse(photo, content_type=content_type)
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response

    fieldsets = (
        ("Registration", {
            "fields": (
                "reference", "owner", "language", "verification_status",
                "withdrawn", "withdrawn_at", "created_at", "updated_at",
            )
        }),
        ("Guardian", {
            "fields": (
                "guardian_name", "guardian_relation_to_candidate",
                "guardian_village", "guardian_district",
                "guardian_phone", "guardian_email",
            )
        }),
        ("Candidate", {
            "fields": (
                "candidate_full_name", "candidate_gender", "candidate_dob",
                "candidate_caste", "candidate_surname", "candidate_education", "candidate_occupation", "candidate_current_city",
                "candidate_photo", "photo_preview",
            )
        }),
        ("Partner preferences", {
            "fields": (
                "preferred_age_min", "preferred_age_max",
                "preferred_location", "preferred_education",
                "allow_different_caste_or_surname",
            )
        }),
        ("Lineage", {
            "fields": ("gotra", "mool_gram", "paternal_line", "maternal_line"),
            "description": (
                "If this section fails to render or throws an error, remove "
                "paternal_line/maternal_line from this fieldset — MongoDB's "
                "EmbeddedModelArrayField doesn't always have full Django admin "
                "widget support. A dedicated lineage-review screen (reusing "
                "your existing /panjikar/lineage page, once properly secured) "
                "is a better long-term home for this than the admin form."
            ),
        }),
        ("Consent", {
            "fields": ("consent_choice", "consent_own_words")
        }),
    )

    actions = ["mark_verified"]

    @admin.action(description="Mark selected registrations as verified")
    def mark_verified(self, request, queryset):
        # IMPORTANT: loop + .save() individually — do NOT use queryset.update().
        # update() bypasses .save() entirely, which means the pre_save/post_save
        # signals in signals.py never fire, and the automated matching engine
        # would silently never run for these registrations.
        count = 0
        failures = []
        for reg in queryset:
            if reg.verification_status != Registration.VerificationStatus.VERIFIED:
                reg.verification_status = Registration.VerificationStatus.VERIFIED
                try:
                    reg.save()
                    count += 1
                except Exception as exc:
                    failures.append(f"{reg.pk}: {exc}")
        message = f"Verified {count} registration(s)."
        if failures:
            message += " Failed: " + "; ".join(failures)
        else:
            message += " Automated matching has been triggered for each."
        self.message_user(request, message)


@admin.register(MatchProposal)
class MatchProposalAdmin(admin.ModelAdmin):
    list_display = ["id", "registration", "your_response", "other_response", "state", "proposed_on"]
    list_filter = ["your_response", "other_response"]
    readonly_fields = [f.name for f in MatchProposal._meta.fields] + ["state"]
    # Fully read-only — these rows are system-generated by the matching
    # engine and should never be hand-edited from the admin.


@admin.register(ConcernReport)
class ConcernReportAdmin(admin.ModelAdmin):
    list_display = ["id", "registration", "topic", "resolved", "submitted_at"]
    list_filter = ["topic", "resolved"]
    readonly_fields = [
        "registration", "registration_reference_text",
        "topic", "description", "contact_back", "submitted_at",
    ]
    # "resolved" stays editable — this is the one place you'd mark a
    # reported concern as looked into.


@admin.register(MatchAttemptLog)
class MatchAttemptLogAdmin(admin.ModelAdmin):
    list_display = ["registration", "outcome", "matched_registration", "ran_at"]
    list_filter = ["outcome"]
    readonly_fields = [
        "registration", "ran_at", "outcome", "matched_registration",
        "candidates_considered", "sapinda_rules_version",
    ]
