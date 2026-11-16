from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("registrations", "0008_match_pair_ids_unique_unordered_match_pair"),
    ]

    operations = [
        migrations.AddField(
            model_name="registration",
            name="prefer_same_gotra",
            field=models.BooleanField(
                default=False,
                help_text=(
                    "When True the matching engine will only propose candidates from the "
                    "same gotra. Leave False (default) to use the standard gotra-exclusion rule."
                ),
            ),
        ),
    ]
