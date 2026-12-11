"""Admin configuration for the core application."""

from django.contrib import admin

from .models import Availability, EmployerProfile, Job, JobApplication, JobSeekerProfile, Team, TeamMember


admin.site.register((EmployerProfile, JobSeekerProfile, Availability, Team, TeamMember, Job, JobApplication))
