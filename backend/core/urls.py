"""API routes for both user dashboards."""

from django.urls import path

from .views import (
    employer_application_detail,
    employer_applications,
    employer_job_detail,
    employer_jobs,
    employer_profile,
    health_check,
    job_seeker_applications,
    job_seeker_profile,
    public_jobs,
)

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("jobs/", public_jobs, name="public-jobs"),
    path("employer/jobs/", employer_jobs, name="employer-jobs"),
    path("employer/jobs/<int:job_id>/", employer_job_detail, name="employer-job-detail"),
    path("employer/applications/", employer_applications, name="employer-applications"),
    path("employer/applications/<int:application_id>/", employer_application_detail, name="employer-application-detail"),
    path("employer/profile/", employer_profile, name="employer-profile"),
    path("job-seeker/applications/", job_seeker_applications, name="job-seeker-applications"),
    path("job-seeker/profile/", job_seeker_profile, name="job-seeker-profile"),
]
