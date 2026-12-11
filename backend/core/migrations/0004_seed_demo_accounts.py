"""Attach the existing mock profiles to usable demo sign-in accounts."""

from django.db import migrations


DEMO_PASSWORD = "DemoPass123!"


def attach_demo_accounts(apps, schema_editor):
    User = apps.get_model("auth", "User")
    EmployerProfile = apps.get_model("core", "EmployerProfile")
    JobSeekerProfile = apps.get_model("core", "JobSeekerProfile")
    db = schema_editor.connection.alias

    accounts = [
        ("employer.demo@example.com", EmployerProfile),
        ("seeker.demo@example.com", JobSeekerProfile),
    ]
    for email, profile_model in accounts:
        profile = profile_model.objects.using(db).filter(user__isnull=True).order_by("id").first()
        if profile is None:
            continue
        manager = User.objects.db_manager(db)
        user = manager.filter(username=email).first()
        if user is None:
            user = manager.create_user(username=email, email=email, password=DEMO_PASSWORD)
        profile.user_id = user.pk
        profile.save(using=db, update_fields=["user"])


def detach_demo_accounts(apps, schema_editor):
    User = apps.get_model("auth", "User")
    EmployerProfile = apps.get_model("core", "EmployerProfile")
    JobSeekerProfile = apps.get_model("core", "JobSeekerProfile")
    db = schema_editor.connection.alias
    EmployerProfile.objects.using(db).filter(user__username="employer.demo@example.com").update(user=None)
    JobSeekerProfile.objects.using(db).filter(user__username="seeker.demo@example.com").update(user=None)
    User.objects.using(db).filter(username__in=("employer.demo@example.com", "seeker.demo@example.com")).delete()


class Migration(migrations.Migration):
    dependencies = [("core", "0003_employerprofile_user_jobseekerprofile_user")]

    operations = [migrations.RunPython(attach_demo_accounts, detach_demo_accounts)]
