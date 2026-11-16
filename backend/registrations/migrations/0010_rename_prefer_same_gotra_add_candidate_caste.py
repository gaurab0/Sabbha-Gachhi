"""
Migration 0010: Replace prefer_same_gotra with same_caste_or_surname.

Old meaning (prefer_same_gotra=True) was: invert gotra exclusion → only match
same gotra. That was incorrect. The new field (same_caste_or_surname) means:
limit matches to candidates sharing the user's caste OR surname.

Policy: existing prefer_same_gotra=True rows are reset to False because the old
value carried the opposite semantics and cannot be safely carried forward.
"""

from django.db import migrations, models


def reset_old_values(apps, schema_editor):
    """Reset any rows that had prefer_same_gotra=True to False on the new field.

    Since prefer_same_gotra=True meant 'only match same gotra' (incorrect
    inverted logic), those values must NOT be carried forward as same_caste_or_surname=True.
    All rows get False; users who want the new filter must opt in again.
    """
    Registration = apps.get_model("registrations", "Registration")
    # Set all to False — the new field's default — regardless of old value.
    Registration.objects.filter(same_caste_or_surname=True).update(same_caste_or_surname=False)


class Migration(migrations.Migration):

    dependencies = [
        ("registrations", "0009_registration_prefer_same_gotra"),
    ]

    operations = [
        # 1. Rename the preference field.
        migrations.RenameField(
            model_name="registration",
            old_name="prefer_same_gotra",
            new_name="same_caste_or_surname",
        ),
        # 2. Update help_text to reflect new meaning.
        migrations.AlterField(
            model_name="registration",
            name="same_caste_or_surname",
            field=models.BooleanField(
                default=False,
                help_text=(
                    "When True the matching engine will additionally require candidates to share "
                    "the user's caste OR surname. Gotra exclusion is always enforced regardless."
                ),
            ),
        ),
        # 3. Reset any old True values — they had wrong semantics.
        migrations.RunPython(reset_old_values, migrations.RunPython.noop),
        # 4. Add candidate_caste field.
        migrations.AddField(
            model_name="registration",
            name="candidate_caste",
            field=models.CharField(
                blank=True,
                default="",
                max_length=150,
                help_text="Community / jati (e.g. 'Maithil Brahmin'). Used for same-caste-or-surname preference matching.",
            ),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name="registration",
            name="candidate_surname",
            field=models.CharField(blank=True, max_length=100),
        ),
    ]
