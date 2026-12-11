"""REST endpoints used by the employer and job seeker dashboards."""

from math import asin, cos, radians, sin, sqrt

from django.contrib.auth import authenticate, get_user_model
from django.db import IntegrityError
from django.db import transaction
from django.db.models import F, Q
from django.utils import timezone
from django.http import JsonResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmployerProfile, Job, JobApplication, JobSeekerProfile, Team, TeamMember
from .serializers import (
    ApplicationCreateSerializer,
    ApplicationStatusSerializer,
    EmployerProfileSerializer,
    JobSeekerProfileSerializer,
    JobWriteSerializer,
    RegistrationSerializer,
    STATUS_LABELS,
    TeamCreateSerializer,
    TeamMemberDecisionSerializer,
)


CITY_CENTER = (47.9184, 106.9177)


class IsEmployerAccount(BasePermission):
    """Limit employer routes to accounts with an employer profile."""

    def has_permission(self, request, _view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, "employer_profile"))


class IsJobSeekerAccount(BasePermission):
    """Limit seeker routes to accounts with a seeker profile."""

    def has_permission(self, request, _view):
        return bool(request.user and request.user.is_authenticated and hasattr(request.user, "job_seeker_profile"))


def _account_role(user):
    if hasattr(user, "employer_profile"):
        return "employer", user.employer_profile
    if hasattr(user, "job_seeker_profile"):
        return "job-seeker", user.job_seeker_profile
    return None, None


def _auth_payload(user, role, profile):
    refresh = RefreshToken.for_user(user)
    serializer = EmployerProfileSerializer if role == "employer" else JobSeekerProfileSerializer
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "role": role,
        "profile": serializer(profile).data,
    }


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
        "decisionAt": application.decision_at.isoformat() if application.decision_at else None,
        "date": _display_date(application.submitted_at),
        "phone": application.phone,
        "email": application.email,
        "age": application.age,
        "experience": application.experience,
        "participantCount": application.participant_count,
        "teamName": application.team.team_name if application.team_id else "",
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
        "teamName": application.team.team_name if application.team_id else "",
        "participantCount": application.participant_count,
        "status": STATUS_LABELS[application.status],
        "submittedAt": application.submitted_at.isoformat(),
        "decisionAt": application.decision_at.isoformat() if application.decision_at else None,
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


def _write_job(request, employer, job=None):
    serializer = JobWriteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    pin = data.pop("pin")
    data["category"] = data.pop("category", "") or ("Багийн ажил" if data["kind"] == Job.TEAM else "Үйлчилгээ")
    data["latitude"] = pin["coordinates"]["lat"]
    data["longitude"] = pin["coordinates"]["lng"]
    data["map_x"] = pin["x"]
    data["map_y"] = pin["y"]
    data["employer"] = employer
    if job:
        for field, value in data.items():
            setattr(job, field, value)
        job.save()
    else:
        job = Job.objects.create(**data)
    return job


@api_view(["POST"])
@permission_classes([AllowAny])
def register_account(request):
    """Create an email/password account for one of the two user roles."""
    serializer = RegistrationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    user_model = get_user_model()
    try:
        with transaction.atomic():
            user = user_model.objects.create_user(
                username=data["email"],
                email=data["email"],
                password=data["password"],
                first_name=data["name"].strip()[:150],
            )
            if data["role"] == "employer":
                profile = EmployerProfile.objects.create(
                    user=user,
                    name=data["name"],
                    phone=data["phone"],
                    email=data["email"],
                    company=data["company"].strip(),
                    register=data["register"],
                    address=data["address"],
                )
            else:
                profile = JobSeekerProfile.objects.create(
                    user=user,
                    name=data["name"],
                    phone=data["phone"],
                    email=data["email"],
                    location=data["location"],
                )
    except IntegrityError:
        return Response({"detail": "Ийм и-мэйлээр бүртгэл үүссэн байна."}, status=status.HTTP_409_CONFLICT)
    return Response(_auth_payload(user, data["role"], profile), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_account(request):
    """Authenticate an email/password pair and enforce the selected role."""
    role = request.data.get("role")
    email = str(request.data.get("email", "")).strip().lower()
    password = request.data.get("password", "")
    if role not in ("employer", "job-seeker") or not email or not password:
        return Response({"detail": "И-мэйл, нууц үг, хэрэглэгчийн төрлөө бөглөнө үү."}, status=status.HTTP_400_BAD_REQUEST)
    user = authenticate(request=request, username=email, password=password)
    if user is None or not user.is_active:
        return Response({"detail": "И-мэйл эсвэл нууц үг буруу байна."}, status=status.HTTP_401_UNAUTHORIZED)
    actual_role, profile = _account_role(user)
    if profile is None:
        return Response({"detail": "Энэ хэрэглэгчид профайл үүсээгүй байна."}, status=status.HTTP_403_FORBIDDEN)
    if role != actual_role:
        return Response({"detail": "Энэ бүртгэл өөр хэрэглэгчийн төрөлтэй байна."}, status=status.HTTP_403_FORBIDDEN)
    return Response(_auth_payload(user, actual_role, profile))


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_account(request):
    """Return the authenticated account's role and profile."""
    role, profile = _account_role(request.user)
    if profile is None:
        return Response({"detail": "Хэрэглэгчийн профайл олдсонгүй."}, status=status.HTTP_403_FORBIDDEN)
    serializer = EmployerProfileSerializer if role == "employer" else JobSeekerProfileSerializer
    return Response({"role": role, "profile": serializer(profile).data})


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(_request):
    """Return backend readiness for the role selection screen."""
    return JsonResponse({"status": "ok", "message": "Part-Time Job Matching API is running"})


@api_view(["GET"])
@permission_classes([AllowAny])
def public_jobs(request):
    """List open jobs for both seeker tabs, with search and distance filters."""
    queryset = Job.objects.filter(active=True, registered_people__lt=F("required_people"))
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
@permission_classes([IsAuthenticated, IsEmployerAccount])
def employer_jobs(request):
    """List or create jobs owned by the authenticated employer."""
    employer = request.user.employer_profile
    if request.method == "GET":
        return Response([_job_for_employer(job) for job in employer.jobs.filter(active=True)])
    job = _write_job(request, employer)
    return Response(_job_for_employer(job), status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated, IsEmployerAccount])
def employer_job_detail(request, job_id):
    """Update an employer job or archive it without erasing its history."""
    employer = request.user.employer_profile
    job = employer.jobs.filter(pk=job_id, active=True).first()
    if job is None:
        return Response({"detail": "Ажлын зар олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "DELETE":
        job.active = False
        job.save(update_fields=["active"])
        return Response(status=status.HTTP_204_NO_CONTENT)
    job = _write_job(request, employer, job=job)
    return Response(_job_for_employer(job))


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsEmployerAccount])
def employer_applications(request):
    """List applications received by the authenticated employer."""
    employer = request.user.employer_profile
    applications = employer.applications.select_related("job", "team")
    return Response([_application_for_employer(item) for item in applications])


@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsEmployerAccount])
def employer_application_detail(request, application_id):
    """Approve or reject a pending application."""
    employer = request.user.employer_profile
    serializer = ApplicationStatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    next_status = next(code for code, display in STATUS_LABELS.items() if display == serializer.validated_data["status"])
    with transaction.atomic():
        application = employer.applications.select_for_update().select_related("team").filter(pk=application_id).first()
        if application is None:
            return Response({"detail": "Хүсэлт олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
        if application.status != JobApplication.PENDING:
            return Response({"detail": "Шийдвэр гарсан хүсэлтийг дахин өөрчлөх боломжгүй."}, status=status.HTTP_409_CONFLICT)
        if next_status == JobApplication.APPROVED and application.job_id:
            job = Job.objects.select_for_update().filter(pk=application.job_id).first()
            if job is not None:
                if job.registered_people + application.participant_count > job.required_people:
                    return Response({"detail": "Ажлын байрны сул орон тоо хүрэлцэхгүй байна."}, status=status.HTTP_409_CONFLICT)
                job.registered_people += application.participant_count
                job.save(update_fields=["registered_people"])
        application.status = next_status
        application.decision_at = timezone.now()
        application.save(update_fields=["status", "decision_at"])
    return Response(_application_for_employer(application))


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated, IsEmployerAccount])
def employer_profile(request):
    """Read or update the authenticated employer profile."""
    profile = request.user.employer_profile
    if request.method == "GET":
        return Response(EmployerProfileSerializer(profile).data)
    serializer = EmployerProfileSerializer(profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated, IsJobSeekerAccount])
def job_seeker_profile(request):
    """Read or update the authenticated seeker profile and availability."""
    profile = request.user.job_seeker_profile
    if request.method == "GET":
        return Response(JobSeekerProfileSerializer(profile).data)
    serializer = JobSeekerProfileSerializer(profile, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


def _team_for_seeker(team, seeker):
    membership = team.members.filter(seeker=seeker).first()
    leader_membership = team.members.filter(member_role=TeamMember.LEADER, member_status=TeamMember.ACCEPTED).select_related("seeker").first()
    is_leader = bool(membership and membership.member_role == TeamMember.LEADER and membership.member_status == TeamMember.ACCEPTED)
    pending = team.members.filter(member_status=TeamMember.PENDING).select_related("seeker") if is_leader else []
    return {
        "id": team.id,
        "teamName": team.team_name,
        "leaderName": leader_membership.seeker.name if leader_membership else "",
        "memberCount": team.members.filter(member_status=TeamMember.ACCEPTED).count(),
        "membershipStatus": membership.member_status if membership else "",
        "isLeader": is_leader,
        "pendingRequests": [
            {"id": item.id, "name": item.seeker.name, "email": item.seeker.email}
            for item in pending
        ],
    }


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, IsJobSeekerAccount])
def job_seeker_teams(request):
    """Browse teams or create a team with the current seeker as its leader."""
    seeker = request.user.job_seeker_profile
    if request.method == "GET":
        teams = Team.objects.prefetch_related("members__seeker").all()
        return Response([_team_for_seeker(team, seeker) for team in teams])
    serializer = TeamCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    with transaction.atomic():
        team = Team.objects.create(team_name=serializer.validated_data["team_name"])
        TeamMember.objects.create(
            team=team, seeker=seeker,
            member_role=TeamMember.LEADER, member_status=TeamMember.ACCEPTED,
        )
    return Response(_team_for_seeker(team, seeker), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsJobSeekerAccount])
def job_seeker_team_membership(request, team_id):
    """Request to join a team; the team leader decides whether to accept."""
    seeker = request.user.job_seeker_profile
    team = Team.objects.filter(pk=team_id).first()
    if team is None:
        return Response({"detail": "Баг олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    membership = TeamMember.objects.filter(team=team, seeker=seeker).first()
    if membership and membership.member_role == TeamMember.LEADER:
        return Response({"detail": "Та энэ багийн ахлагч байна."}, status=status.HTTP_409_CONFLICT)
    if membership and membership.member_status in (TeamMember.PENDING, TeamMember.ACCEPTED):
        return Response({"detail": "Таны багт нэгдэх хүсэлт бүртгэлтэй байна."}, status=status.HTTP_409_CONFLICT)
    if membership:
        membership.member_status = TeamMember.PENDING
        membership.joined_at = timezone.now()
        membership.save(update_fields=["member_status", "joined_at"])
    else:
        TeamMember.objects.create(team=team, seeker=seeker, member_status=TeamMember.PENDING)
    return Response(_team_for_seeker(team, seeker), status=status.HTTP_201_CREATED)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsJobSeekerAccount])
def job_seeker_team_member_detail(request, member_id):
    """Accept or reject a pending membership request as the team leader."""
    seeker = request.user.job_seeker_profile
    membership = TeamMember.objects.select_related("team", "seeker").filter(pk=member_id).first()
    if membership is None:
        return Response({"detail": "Гишүүний хүсэлт олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    is_leader = TeamMember.objects.filter(
        team=membership.team, seeker=seeker,
        member_role=TeamMember.LEADER, member_status=TeamMember.ACCEPTED,
    ).exists()
    if not is_leader:
        return Response({"detail": "Зөвхөн багийн ахлагч гишүүний хүсэлтийг шийднэ."}, status=status.HTTP_403_FORBIDDEN)
    if membership.member_role == TeamMember.LEADER or membership.member_status != TeamMember.PENDING:
        return Response({"detail": "Зөвхөн хүлээгдэж буй хүсэлтийг шийдвэрлэнэ."}, status=status.HTTP_409_CONFLICT)
    serializer = TeamMemberDecisionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    membership.member_status = serializer.validated_data["member_status"]
    membership.save(update_fields=["member_status"])
    return Response(_team_for_seeker(membership.team, seeker))


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, IsJobSeekerAccount])
def job_seeker_applications(request):
    """List the authenticated seeker's applications or submit one for an open job."""
    seeker = request.user.job_seeker_profile
    if request.method == "GET":
        applications = JobApplication.objects.filter(
            Q(applicant=seeker) |
            Q(team__members__seeker=seeker, team__members__member_status=TeamMember.ACCEPTED)
        ).select_related("job", "team").distinct()
        return Response([_application_for_seeker(item) for item in applications])
    serializer = ApplicationCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    job = Job.objects.filter(pk=data["job_id"], active=True).first()
    if job is None:
        return Response({"detail": "Нээлттэй ажлын зар олдсонгүй."}, status=status.HTTP_404_NOT_FOUND)
    team = None
    participant_count = 1
    if job.kind == Job.TEAM:
        team = Team.objects.filter(pk=data.get("team_id")).first()
        if team is None:
            return Response({"detail": "Багийн ажлын хүсэлтэд өөрийн багийг сонгоно уу."}, status=status.HTTP_400_BAD_REQUEST)
        if not TeamMember.objects.filter(team=team, seeker=seeker, member_role=TeamMember.LEADER, member_status=TeamMember.ACCEPTED).exists():
            return Response({"detail": "Багийн хүсэлтийг зөвхөн багийн ахлагч илгээнэ."}, status=status.HTTP_403_FORBIDDEN)
        participant_count = team.members.filter(member_status=TeamMember.ACCEPTED).count()
        if participant_count < 2:
            return Response({"detail": "Багт хоёр ба түүнээс олон зөвшөөрөгдсөн гишүүн бүрдүүлнэ үү."}, status=status.HTTP_400_BAD_REQUEST)
        if participant_count > job.required_people - job.registered_people:
            return Response({"detail": "Багийн хүний тоо ажлын сул орон тооноос их байна."}, status=status.HTTP_400_BAD_REQUEST)
        duplicate = JobApplication.objects.filter(job=job, team=team).exists()
    else:
        if data.get("team_id"):
            return Response({"detail": "Ганцаарчилсан ажилд баг сонгох шаардлагагүй."}, status=status.HTTP_400_BAD_REQUEST)
        if job.registered_people >= job.required_people:
            return Response({"detail": "Энэ ажлын сул орон тоо дүүрсэн байна."}, status=status.HTTP_409_CONFLICT)
        duplicate = JobApplication.objects.filter(job=job, applicant=seeker).exists()
    if duplicate:
        return Response({"detail": "Энэ ажлын байранд хүсэлт өмнө нь илгээсэн байна."}, status=status.HTTP_409_CONFLICT)
    seeker.name = data["name"]
    seeker.phone = data["phone"]
    if data.get("email"):
        seeker.email = data["email"]
    seeker.save(update_fields=["name", "phone", "email"])
    try:
        application = JobApplication.objects.create(
            job=job,
            employer=job.employer,
            applicant=seeker if team is None else None,
            team=team,
            name=data["name"],
            phone=data["phone"],
            email=data.get("email", ""),
            age=data.get("age"),
            experience=data.get("experience", ""),
            participant_count=participant_count,
            job_snapshot=_snapshot(job),
        )
    except IntegrityError:
        return Response({"detail": "Энэ ажлын байранд хүсэлт өмнө нь илгээсэн байна."}, status=status.HTTP_409_CONFLICT)
    return Response(_application_for_seeker(application), status=status.HTTP_201_CREATED)
