"""
Celery tasks for the Sabha Gachhi backend.
"""

import logging

from bson import ObjectId
from bson.errors import InvalidId
from celery import shared_task
from django.db.models import Q

from .models import Registration
from .matching_engine import create_automated_proposal
from .notifications import send_match_notification

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    autoretry_for=(Exception,),
    dont_autoretry_for=(Registration.DoesNotExist, InvalidId),
    retry_backoff=True,
    retry_backoff_max=300,
    retry_jitter=True,
    max_retries=5,
)
def run_matching_engine_task(self, registration_id: str):
    """
    Celery task that runs the automated matchmaking engine for a
    registration, persists Match records, and creates automated
    MatchProposal records for the top candidate. Idempotent —
    re-running upserts Match records rather than duplicating them.

    Usage:
        run_matching_engine_task.delay(str(registration_id))
    """
    from .models import Match, MatchAttemptLog

    logger.info("Matching task started registration_id=%s", registration_id)
    try:
        try:
            registration = Registration.objects.get(pk=registration_id)
        except InvalidId:
            registration = Registration.objects.get(pk=ObjectId(registration_id))
    except Exception:
        logger.exception("Matching task failed registration_id=%s", registration_id)
        raise

    try:
        already_processed = MatchAttemptLog.objects.filter(
            registration=registration
        ).exists() or Match.objects.filter(
            Q(registration=registration) | Q(candidate=registration)
        ).exists()
        if already_processed:
            logger.info("Matching task already processed registration_id=%s", registration_id)
            logger.info(
                "Matching task finished registration_id=%s already_processed=true",
                registration_id,
            )
            return {
                "registration_reference": registration.reference,
                "final_match_count": Match.objects.filter(
                    Q(registration=registration) | Q(candidate=registration)
                ).count(),
                "already_processed": True,
            }
    except Exception:
        logger.exception("Matching task failed registration_id=%s", registration_id)
        raise

    try:
        create_automated_proposal(registration)

        # Notify both users about new matches. Dereference the FK so we
        # pass Registration instances (values_list would hand back raw ids).
        # Materialize once to avoid re-querying for the final count.
        final_matches = list(
            Match.objects.filter(
                registration=registration,
                status=Match.Status.PENDING,
            )
        )
        for match in final_matches:
            candidate = match.candidate
            send_match_notification(registration, candidate)
            send_match_notification(candidate, registration)

        result = {
            "registration_reference": registration.reference,
            "final_match_count": len(final_matches),
        }
        logger.info(
            "Matching task finished registration_id=%s result=%s",
            registration_id,
            result,
        )
        return result
    except Exception:
        logger.exception("Matching task failed registration_id=%s", registration_id)
        raise


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def create_automated_proposal_task(self, registration_id: int):
    """
    Celery task that creates a MatchProposal for a registration
    after matching. Separate task so the engine and proposal creation
    can be monitored independently.
    """
    from .models import Registration

    try:
        registration = Registration.objects.get(pk=registration_id)
    except Registration.DoesNotExist:
        # retry() re-queues the task and raises celery.exceptions.Retry
        # (throw=True by default), so execution never falls through here.
        raise self.retry(countdown=30)

    proposal = create_automated_proposal(registration)

    if proposal:
        return {"proposal_id": proposal.id, "reference": registration.reference}
    return {"proposal_id": None, "reference": registration.reference}
