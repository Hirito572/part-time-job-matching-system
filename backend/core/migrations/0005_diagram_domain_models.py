from datetime import time

import django.db.models.deletion
from django.db import migrations, models


DAY_NUMBERS = {
    "Даваа": 0,
    "Мягмар": 1,
    "Лхагва": 2,
    "Пүрэв": 3,
    "Баасан": 4,
    "Бямба": 5,
    "Ням": 6,
}
DAY_NAMES = {number: name for name, number in DAY_NUMBERS.items()}


def move_availability_to_rows(apps, schema_editor):
    db = schema_editor.connection.alias
    Profile = apps.get_model("core", "JobSeekerProfile")
    Availability = apps.get_model("core", "Availability")
    for profile in Profile.objects.using(db).all().iterator():
        by_day = {}
        for item in profile.availability or []:
            day = item.get("day")
            day_number = DAY_NUMBERS.get(day)
            if day_number is None:
                continue
            by_day[day_number] = {
                "enabled": bool(item.get("enabled", True)),
                "start_time": time.fromisoformat(item.get("start") or "18:00"),
                "end_time": time.fromisoformat(item.get("end") or "23:00"),
            }
        Availability.objects.using(db).bulk_create([
            Availability(seeker_id=profile.pk, day_of_week=day_number, **values)
            for day_number, values in by_day.items()
        ])

def move_availability_to_json(apps, schema_editor):
    db = schema_editor.connection.alias
    Profile = apps.get_model("core", "JobSeekerProfile")
    Availability = apps.get_model("core", "Availability")
    for profile in Profile.objects.using(db).all().iterator():
        rows = Availability.objects.using(db).filter(seeker_id=profile.pk).order_by("day_of_week")
        profile.availability = [
            {
                "day": DAY_NAMES[row.day_of_week],
                "enabled": row.enabled,
                "start": row.start_time.strftime("%H:%M"),
                "end": row.end_time.strftime("%H:%M"),
            }
            for row in rows
        ]
        profile.save(using=db, update_fields=["availability"])


class Migration(migrations.Migration):
    dependencies = [("core", "0004_seed_demo_accounts")]

    operations = [
        migrations.CreateModel(
            name="Availability",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("day_of_week", models.PositiveSmallIntegerField(choices=[(0, "Даваа"), (1, "Мягмар"), (2, "Лхагва"), (3, "Пүрэв"), (4, "Баасан"), (5, "Бямба"), (6, "Ням")])),
                ("start_time", models.TimeField()),
                ("end_time", models.TimeField()),
                ("enabled", models.BooleanField(default=True)),
                ("seeker", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="availability_slots", to="core.jobseekerprofile")),
            ],
            options={"ordering": ["day_of_week", "start_time"]},
        ),
        migrations.CreateModel(
            name="Team",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("team_name", models.CharField(max_length=120)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={"ordering": ["team_name", "id"]},
        ),
        migrations.CreateModel(
            name="TeamMember",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("member_role", models.CharField(choices=[("leader", "Багийн ахлагч"), ("member", "Гишүүн")], default="member", max_length=12)),
                ("member_status", models.CharField(choices=[("pending", "Хүлээгдэж буй"), ("accepted", "Зөвшөөрсөн"), ("rejected", "Татгалзсан")], default="pending", max_length=12)),
                ("joined_at", models.DateTimeField(auto_now_add=True)),
                ("seeker", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="team_memberships", to="core.jobseekerprofile")),
                ("team", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="members", to="core.team")),
            ],
            options={"ordering": ["joined_at", "id"]},
        ),
        migrations.AddConstraint(
            model_name="availability",
            constraint=models.UniqueConstraint(fields=("seeker", "day_of_week"), name="unique_availability_day_per_seeker"),
        ),
        migrations.AddConstraint(
            model_name="teammember",
            constraint=models.UniqueConstraint(fields=("team", "seeker"), name="unique_team_membership"),
        ),
        migrations.AddField(
            model_name="jobapplication",
            name="team",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="applications", to="core.team"),
        ),
        migrations.AddField(
            model_name="jobapplication",
            name="decision_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddConstraint(
            model_name="jobapplication",
            constraint=models.UniqueConstraint(condition=models.Q(("job__isnull", False), ("team__isnull", False)), fields=("job", "team"), name="unique_team_application_per_job"),
        ),
        migrations.RunPython(move_availability_to_rows, move_availability_to_json),
        migrations.RemoveField(model_name="jobseekerprofile", name="availability"),
    ]
