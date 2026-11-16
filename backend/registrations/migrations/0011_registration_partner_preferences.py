from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("registrations", "0010_rename_prefer_same_gotra_add_candidate_caste"),
    ]

    operations = [
        migrations.AddField(
            model_name="registration",
            name="preferred_age_min",
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="registration",
            name="preferred_age_max",
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="registration",
            name="preferred_location",
            field=models.CharField(blank=True, max_length=150),
        ),
        migrations.AddField(
            model_name="registration",
            name="preferred_education",
            field=models.CharField(blank=True, max_length=200),
        ),
    ]
