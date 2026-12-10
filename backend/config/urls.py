"""URL configuration for the backend project."""

from django.contrib import admin
from django.urls import include, path
from core.metrics import metrics_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("core.urls")),
    path("metrics", metrics_view, name="metrics"),
]
