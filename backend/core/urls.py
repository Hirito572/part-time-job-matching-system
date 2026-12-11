"""API routes for both user dashboards."""

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    current_account,
    employer_application_detail,
    employer_applications,
    employer_job_detail,
    employer_jobs,
    employer_profile,
    health_check,
    job_seeker_applications,
    job_seeker_profile,
    job_seeker_team_member_detail,
    job_seeker_team_membership,
    job_seeker_teams,
    login_account,
    public_jobs,
    register_account,
)

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("auth/login/", login_account, name="auth-login"),
    path("auth/register/", register_account, name="auth-register"),
    path("auth/me/", current_account, name="auth-current-account"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="auth-token-refresh"),
    path("jobs/", public_jobs, name="public-jobs"),
    path("employer/jobs/", employer_jobs, name="employer-jobs"),
    path("employer/jobs/<int:job_id>/", employer_job_detail, name="employer-job-detail"),
    path("employer/applications/", employer_applications, name="employer-applications"),
    path("employer/applications/<int:application_id>/", employer_application_detail, name="employer-application-detail"),
    path("employer/profile/", employer_profile, name="employer-profile"),
    path("job-seeker/applications/", job_seeker_applications, name="job-seeker-applications"),
    path("job-seeker/profile/", job_seeker_profile, name="job-seeker-profile"),
    path("job-seeker/teams/", job_seeker_teams, name="job-seeker-teams"),
    path("job-seeker/teams/<int:team_id>/membership/", job_seeker_team_membership, name="job-seeker-team-membership"),
    path("job-seeker/team-members/<int:member_id>/", job_seeker_team_member_detail, name="job-seeker-team-member-detail"),
]
