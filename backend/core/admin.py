"""Admin configuration for the core application."""

from django.contrib import admin

from .models import EmployerProfile, Job, JobApplication, JobSeekerProfile


admin.site.register((EmployerProfile, JobSeekerProfile, Job, JobApplication))
