from django.db import migrations, models


def default_to_shared_identity(apps, schema_editor):
    """Make existing registrations follow the new same-identity default."""
    Registration = apps.get_model("registrations", "Registration")
    Registration.objects.all().update(allow_different_caste_or_surname=False)


def restore_legacy_default(apps, schema_editor):
    """Restore the legacy broad-matching behavior when rolling back."""
    Registration = apps.get_model("registrations", "Registration")
    Registration.objects.all().update(allow_different_caste_or_surname=False)


class Migration(migrations.Migration):
    dependencies = [
        ("registrations", "0011_registration_partner_preferences"),
    ]

    operations = [
        migrations.RenameField(
            model_name="registration",
            old_name="same_caste_or_surname",
            new_name="allow_different_caste_or_surname",
        ),
        migrations.AlterField(
            model_name="registration",
            name="allow_different_caste_or_surname",
            field=models.BooleanField(
                default=False,
                help_text=(
                    "When True candidates may have a different caste and surname. By default "
                    "the matching engine requires a shared caste or surname when available. "
                    "Gotra exclusion is always enforced regardless."
                ),
            ),
        ),
        migrations.RunPython(default_to_shared_identity, restore_legacy_default),
    ]
