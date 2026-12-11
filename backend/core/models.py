"""Database models for the job matching prototype."""

from django.conf import settings
from django.db import models


class EmployerProfile(models.Model):
    """Single demo employer profile used by the current employer dashboard."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="employer_profile",
    )
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    email = models.EmailField()
    company = models.CharField(max_length=180)
    register = models.CharField(max_length=32, blank=True)
    address = models.CharField(max_length=240, blank=True)

    def __str__(self):
        return self.company


class JobSeekerProfile(models.Model):
    """Job seeker account profile."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="job_seeker_profile",
    )
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    email = models.EmailField()
    location = models.CharField(max_length=180)

    def __str__(self):
        return self.name


class Availability(models.Model):
    """A seeker's available time slot for one day of the week."""

    DAYS = [
        (0, "Даваа"), (1, "Мягмар"), (2, "Лхагва"), (3, "Пүрэв"),
        (4, "Баасан"), (5, "Бямба"), (6, "Ням"),
    ]

    seeker = models.ForeignKey(
        JobSeekerProfile, on_delete=models.CASCADE, related_name="availability_slots",
    )
    day_of_week = models.PositiveSmallIntegerField(choices=DAYS)
    start_time = models.TimeField()
    end_time = models.TimeField()
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ["day_of_week", "start_time"]
        constraints = [
            models.UniqueConstraint(
                fields=["seeker", "day_of_week"], name="unique_availability_day_per_seeker",
            ),
        ]

    def __str__(self):
        return f"{self.seeker.name} · {self.get_day_of_week_display()}"


class Team(models.Model):
    """A group of job seekers that can apply for team listings together."""

    team_name = models.CharField(max_length=120)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["team_name", "id"]

    def __str__(self):
        return self.team_name


class TeamMember(models.Model):
    LEADER = "leader"
    MEMBER = "member"
    ROLE_CHOICES = [(LEADER, "Багийн ахлагч"), (MEMBER, "Гишүүн")]
    PENDING = "pending"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    STATUS_CHOICES = [
        (PENDING, "Хүлээгдэж буй"), (ACCEPTED, "Зөвшөөрсөн"), (REJECTED, "Татгалзсан"),
    ]

    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name="members")
    seeker = models.ForeignKey(JobSeekerProfile, on_delete=models.CASCADE, related_name="team_memberships")
    member_role = models.CharField(max_length=12, choices=ROLE_CHOICES, default=MEMBER)
    member_status = models.CharField(max_length=12, choices=STATUS_CHOICES, default=PENDING)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["joined_at", "id"]
        constraints = [
            models.UniqueConstraint(fields=["team", "seeker"], name="unique_team_membership"),
        ]

    def __str__(self):
        return f"{self.seeker.name} · {self.team.team_name}"


class Job(models.Model):
    """A public job listing, whether seeded or created by an employer."""

    SOLO = "solo"
    TEAM = "team"
    KIND_CHOICES = [(SOLO, "Ганцаараа хийх ажил"), (TEAM, "Багаар хийх ажил")]

    employer = models.ForeignKey(
        EmployerProfile, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="jobs",
    )
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    company = models.CharField(max_length=180)
    kind = models.CharField(max_length=12, choices=KIND_CHOICES, default=SOLO)
    category = models.CharField(max_length=80, default="Үйлчилгээ")
    salary = models.CharField(max_length=100)
    schedule = models.CharField(max_length=120)
    required_people = models.PositiveSmallIntegerField(default=1)
    registered_people = models.PositiveSmallIntegerField(default=0)
    requirements = models.TextField(blank=True)
    location_area = models.CharField(max_length=120, blank=True)
    location = models.CharField(max_length=180)
    zip_code = models.CharField(max_length=12, blank=True)
    map_x = models.FloatField(default=50)
    map_y = models.FloatField(default=50)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    logo = models.CharField(max_length=12, blank=True)
    tone = models.CharField(max_length=24, default="cocoa")
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.title


class JobApplication(models.Model):
    """A seeker application with a snapshot so history survives job removal."""

    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    STATUS_CHOICES = [
        (PENDING, "Хүлээгдэж буй"),
        (APPROVED, "Зөвшөөрсөн"),
        (REJECTED, "Татгалзсан"),
    ]

    job = models.ForeignKey(
        Job, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="applications",
    )
    employer = models.ForeignKey(
        EmployerProfile, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="applications",
    )
    applicant = models.ForeignKey(
        JobSeekerProfile, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="applications",
    )
    team = models.ForeignKey(
        Team, null=True, blank=True, on_delete=models.SET_NULL,
        related_name="applications",
    )
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    email = models.EmailField(blank=True)
    age = models.PositiveSmallIntegerField(null=True, blank=True)
    experience = models.TextField(blank=True)
    participant_count = models.PositiveSmallIntegerField(default=1)
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default=PENDING)
    color = models.CharField(max_length=12, default="#899A77")
    job_snapshot = models.JSONField(default=dict)
    submitted_at = models.DateTimeField(auto_now_add=True)
    decision_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["job", "applicant"],
                condition=models.Q(job__isnull=False, applicant__isnull=False),
                name="unique_demo_application_per_job",
            ),
            models.UniqueConstraint(
                fields=["job", "team"],
                condition=models.Q(job__isnull=False, team__isnull=False),
                name="unique_team_application_per_job",
            ),
        ]

    def __str__(self):
        return f"{self.name} → {self.job_snapshot.get('title', 'job')}"
