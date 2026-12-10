"""REST endpoints used by the employer and job seeker dashboards."""

from math import asin, cos, radians, sin, sqrt

from django.db import IntegrityError
from django.db.models import Q
from django.utils import timezone
from django.http import JsonResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import EmployerProfile, Job, JobApplication, JobSeekerProfile
from .serializers import (
    ApplicationCreateSerializer,
    ApplicationStatusSerializer,
    EmployerProfileSerializer,
    JobSeekerProfileSerializer,
    JobWriteSerializer,
    STATUS_LABELS,
)


CITY_CENTER = (47.9184, 106.9177)


def _demo_employer():
    return EmployerProfile.objects.order_by("id").first()


def _demo_seeker():
    return JobSeekerProfile.objects.order_by("id").first()


def _kind_label(kind):
    return "Багаар хийх ажил" if kind == Job.TEAM else "Ганцаараа хийх ажил"


def _job_pin(job):
    return {
        "x": job.map_x,
        "y": job.map_y,
        "coordinates": {
            "lat": job.latitude if job.latitude is not None else CITY_CENTER[0],
            "lng": job.longitude if job.longitude is not None else CITY_CENTER[1],
        },
    }


def _distance_km(job, origin):
    if job.latitude is None or job.longitude is None:
        return 0.0
    lat1, lon1 = map(radians, origin)
    lat2, lon2 = radians(job.latitude), radians(job.longitude)
    delta_lat, delta_lon = lat2 - lat1, lon2 - lon1
    arc = 2 * asin(sqrt(sin(delta_lat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(delta_lon / 2) ** 2))
    return round(6371 * arc, 1)


def _job_for_employer(job):
    return {
        "id": job.id,
        "createdAt": timezone.localtime(job.created_at).isoformat(),
        "title": job.title,
        "description": job.description,
        "company": job.company,
        "kind": _kind_label(job.kind),
        "salary": job.salary,
        "schedule": job.schedule,
        "requiredPeople": job.required_people,
        "requirements": job.requirements,
        "locationArea": job.location_area,
        "location": job.location,
        "zipCode": job.zip_code,
        "pin": _job_pin(job),
        "active": job.active,
    }


def _job_for_seeker(job, origin=CITY_CENTER):
    category = job.category or ("Багийн ажил" if job.kind == Job.TEAM else "Үйлчилгээ")
    logo = job.logo or "".join(part[0] for part in job.company.split()[:2]).upper()
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "category": category,
        "salary": job.salary,
        "location": job.location_area or job.location,
        "distance": _distance_km(job, origin),
        "hours": job.schedule,
        "logo": logo,
        "tone": job.tone,
        "description": job.description,
        "requirements": job.requirements,
        "kind": job.kind,
        "requiredPeople": job.required_people,
        "registered": job.registered_people,
    }


def _display_date(value):
    local = timezone.localtime(value)
    return local.strftime("%Y.%m.%d · %H:%M")


def _initials(name):
    parts = name.strip().split()
    return "".join(part[0] for part in (parts[0], parts[-1]) if part)[:2].upper() if parts else "АЖ"


def _application_for_employer(application):
    return {
        "id": application.id,
        "name": application.name,
        "initials": _initials(application.name),
        "jobId": application.job_id or 0,
        "submittedAt": application.submitted_at.isoformat(),
        "date": _display_date(application.submitted_at),
        "phone": application.phone,
        "email": application.email,
        "age": application.age,
        "experience": application.experience,
        "participantCount": application.participant_count,
        "jobSnapshot": application.job_snapshot,
        "status": STATUS_LABELS[application.status],
        "color": application.color,
    }


def _application_for_seeker(application, origin=CITY_CENTER):
    if application.job and application.job.active:
        job = _job_for_seeker(application.job, origin)
    else:
        snapshot = application.job_snapshot or {}
        kind = snapshot.get("kind", "Ганцаараа хийх ажил")
        job = {
            "id": application.job_id or application.id,
            "title": snapshot.get("title", "Устгасан ажлын зар"),
            "company": snapshot.get("company", ""),
            "category": "Багийн ажил" if kind in ("team", "Багаар хийх ажил") else "Үйлчилгээ",
            "salary": snapshot.get("salary", ""),
            "location": snapshot.get("locationArea", snapshot.get("location", "")),
            "distance": 0,
            "hours": snapshot.get("schedule", ""),
            "logo": "",
            "tone": "cocoa",
            "description": snapshot.get("description", ""),
            "requirements": snapshot.get("requirements", ""),
            "kind": "team" if kind in ("team", "Багаар хийх ажил") else "solo",
            "requiredPeople": snapshot.get("requiredPeople", 1),
            "registered": 0,
        }
    return {
        **job,
        "applicationId": application.id,
        "status": STATUS_LABELS[application.status],
        "submittedAt": application.submitted_at.isoformat(),
        "date": _display_date(application.submitted_at),
    }


def _snapshot(job):
    return {
        "title": job.title,
        "company": job.company,
        "kind": _kind_label(job.kind),
        "schedule": job.schedule,
        "salary": job.salary,
        "description": job.description,
        "requirements": job.requirements,
        "locationArea": job.location_area,
        "location": job.location,
        "zipCode": job.zip_code,
        "requiredPeople": job.required_people,
        "pin": _job_pin(job),
    }


def _write_job(request, job=None):
    serializer = JobWriteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    pin = data.pop("pin")
    data["category"] = data.pop("category", "") or ("Багийн ажил" if data["kind"] == Job.TEAM else "Үйлчилгээ")
    data["latitude"] = pin["coordinates"]["lat"]
    data["longitude"] = pin["coordinates"]["lng"]
    data["map_x"] = pin["x"]
    data["map_y"] = pin["y"]
    data["employer"] = _demo_employer()
    if job:
        for field, value in data.items():
            setattr(job, field, value)
        job.save()
    else:
        job = Job.objects.create(**data)
    return job


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(_request):
    """Return backend readiness for the role selection screen."""
    return JsonResponse({"status": "ok", "message": "Part-Time Job Matching API is running"})


@api_view(["GET"])
@permission_classes([AllowAny])
def public_jobs(request):
    """List open jobs for both seeker tabs, with search and distance filters."""
    queryset = Job.objects.filter(active=True)
    kind = request.query_params.get("kind")
    if kind in (Job.SOLO, "Ганцаараа хийх ажил"):
        queryset = queryset.filter(kind=Job.SOLO)
    elif kind in (Job.TEAM, "Багаар хийх ажил"):
        queryset = queryset.filter(kind=Job.TEAM)
    query = request.query_params.get("q", "").strip()
    if query:
        queryset = queryset.filter(Q(title__icontains=query) | Q(company__icontains=query) | Q(description__icontains=query))
    category = request.query_params.get("category", "").strip()
    if category:
        queryset = queryset.filter(category__iexact=category)
    schedule = request.query_params.get("schedule", "").strip()
    if schedule == "Орой":
        queryset = queryset.filter(Q(schedule__icontains="17:") | Q(schedule__icontains="18:") | Q(schedule__icontains="19:"))
    elif schedule == "Амралтын өдөр":
        queryset = queryset.filter(Q(schedule__icontains="Бямба") | Q(schedule__icontains="Ням") | Q(schedule__icontains="weekend"))
    try:
        latitude = float(request.query_params.get("lat", CITY_CENTER[0]))
        longitude = float(request.query_params.get("lng", CITY_CENTER[1]))
        origin = (latitude, longitude)
        radius = float(request.query_params.get("radius", 0))
    except (TypeError, ValueError):
        return Response({"detail": "Байршлын шүүлтүүрийн утга буруу байна."}, status=status.HTTP_400_BAD_REQUEST)
    results = [_job_for_seeker(job, origin) for job in queryset]
    if radius > 0:
        results = [item for item in results if item["distance"] <= radius]
    return Response(results)


@api_view(["GET", "POST"])
@permission_classes([AllowAny])
def employer_jobs(request):
    """List or create jobs owned by the current demo employer."""
    employer = _demo_employer()
    if request.method == "GET":
        return Response([_job_for_employer(job) for job in employer.jobs.filter(active=True)])
    job = _write_job(request)
    return Response(_job_for_employer(job), status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([AllowAny])
def employer_job_detail(request, job_id):
    """Update a demo employer job or archive it without erasing its history."""
    employer = _demo_employer()
    job = employer.jobs.filter(pk=job_id, active=True).first()
    if job is None:
        return Response({"detail": "Ажлын зар олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "DELETE":
        job.active = False
        job.save(update_fields=["active"])
        return Response(status=status.HTTP_204_NO_CONTENT)
    job = _write_job(request, job=job)
    return Response(_job_for_employer(job))


@api_view(["GET"])
@permission_classes([AllowAny])
def employer_applications(request):
    """List applications received by the current demo employer."""
    employer = _demo_employer()
    applications = employer.applications.select_related("job")
    return Response([_application_for_employer(item) for item in applications])


@api_view(["PATCH"])
@permission_classes([AllowAny])
def employer_application_detail(request, application_id):
    """Approve or reject a pending application."""
    employer = _demo_employer()
    application = employer.applications.filter(pk=application_id).first()
    if application is None:
        return Response({"detail": "Хүсэлт олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    serializer = ApplicationStatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    label = serializer.validated_data["status"]
    application.status = next(code for code, display in STATUS_LABELS.items() if display == label)
    application.save(update_fields=["status"])
    return Response(_application_for_employer(application))


@api_view(["GET", "PATCH"])
@permission_classes([AllowAny])
def employer_profile(request):
    """Read or update the current demo employer profile."""
    profile = _demo_employer()
    if request.method == "GET":
        return Response(EmployerProfileSerializer(profile).data)
    serializer = EmployerProfileSerializer(profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET", "PATCH"])
@permission_classes([AllowAny])
def job_seeker_profile(request):
    """Read or update the current demo job seeker profile and availability."""
    profile = _demo_seeker()
    if request.method == "GET":
        return Response(JobSeekerProfileSerializer(profile).data)
    serializer = JobSeekerProfileSerializer(profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET", "POST"])
@permission_classes([AllowAny])
def job_seeker_applications(request):
    """List the current seeker's applications or submit one for an open job."""
    seeker = _demo_seeker()
    if request.method == "GET":
        return Response([_application_for_seeker(item) for item in seeker.applications.select_related("job")])
    serializer = ApplicationCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    job = Job.objects.filter(pk=data["job_id"], active=True).first()
    if job is None:
        return Response({"detail": "Нээлттэй ажлын зар олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    if JobApplication.objects.filter(job=job, applicant=seeker).exists():
        return Response({"detail": "Энэ ажлын байранд хүсэлт өмнө нь илгээсэн байна."}, status=status.HTTP_409_CONFLICT)
    if job.kind == Job.TEAM and data["participant_count"] > job.required_people:
        return Response({"detail": "Оролцогчийн тоо шаардлагатай хүний тооноос их байна."}, status=status.HTTP_400_BAD_REQUEST)
    seeker.name = data["name"]
    seeker.phone = data["phone"]
    if data.get("email"):
        seeker.email = data["email"]
    seeker.save(update_fields=["name", "phone", "email"])
    try:
        application = JobApplication.objects.create(
            job=job,
            employer=job.employer,
            applicant=seeker,
            name=data["name"],
            phone=data["phone"],
            email=data.get("email", ""),
            age=data.get("age"),
            experience=data.get("experience", ""),
            participant_count=data["participant_count"],
            job_snapshot=_snapshot(job),
        )
    except IntegrityError:
        return Response({"detail": "Энэ ажлын байранд хүсэлт өмнө нь илгээсэн байна."}, status=status.HTTP_409_CONFLICT)
    return Response(_application_for_seeker(application), status=status.HTTP_201_CREATED)
