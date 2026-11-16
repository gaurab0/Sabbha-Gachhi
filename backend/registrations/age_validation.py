from datetime import date

from django.core.exceptions import ValidationError


MIN_AGE = 18


def age_from_dob(dob: date, today: date | None = None) -> int:
    """Return whole years, accounting for whether this year's birthday passed."""
    today = today or date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


def validate_age_values(
    candidate_dob: date | None,
    preferred_age_min: int | None,
    preferred_age_max: int | None,
    today: date | None = None,
) -> dict[str, str]:
    """Validate the registration age and optional partner age bounds."""
    errors: dict[str, str] = {}
    if candidate_dob is not None and age_from_dob(candidate_dob, today) < MIN_AGE:
        errors["candidate_dob"] = f"The candidate must be at least {MIN_AGE} years old."

    for field, value in (
        ("preferred_age_min", preferred_age_min),
        ("preferred_age_max", preferred_age_max),
    ):
        if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < MIN_AGE):
            errors[field] = f"Preferred age must be a whole number at least {MIN_AGE}."

    if (
        preferred_age_min is not None
        and preferred_age_max is not None
        and preferred_age_min > preferred_age_max
    ):
        errors["preferred_age_min"] = "Minimum preferred age cannot exceed maximum preferred age."
    return errors


def validate_registration_ages(
    candidate_dob: date | None,
    preferred_age_min: int | None,
    preferred_age_max: int | None,
    today: date | None = None,
) -> None:
    errors = validate_age_values(candidate_dob, preferred_age_min, preferred_age_max, today)
    if errors:
        raise ValidationError(errors)
