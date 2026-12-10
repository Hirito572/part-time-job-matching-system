"""Database models for the job matching prototype."""

from django.db import models


class EmployerProfile(models.Model):
    """Single demo employer profile used by the current employer dashboard."""

    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    email = models.EmailField()
    company = models.CharField(max_length=180)
    register = models.CharField(max_length=32, blank=True)
    address = models.CharField(max_length=240, blank=True)

    def __str__(self):
        return self.company


class JobSeekerProfile(models.Model):
    """Single demo job seeker profile and weekly availability."""

    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=32)
    email = models.EmailField()
    location = models.CharField(max_length=180)
    availability = models.JSONField(default=list, blank=True)

    def __str__(self):
        return self.name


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

    class Meta:
        ordering = ["-submitted_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["job", "applicant"],
                condition=models.Q(job__isnull=False, applicant__isnull=False),
                name="unique_demo_application_per_job",
            ),
        ]

    def __str__(self):
        return f"{self.name} → {self.job_snapshot.get('title', 'job')}"
