"""Request serializers and dashboard profile payloads."""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from django.db.models import Q
from rest_framework import serializers

from .models import Availability, EmployerProfile, Job, JobApplication, JobSeekerProfile


KIND_LABELS = {
    "solo": Job.SOLO,
    "team": Job.TEAM,
    "Ганцаараа хийх ажил": Job.SOLO,
    "Багаар хийх ажил": Job.TEAM,
}
STATUS_LABELS = {
    JobApplication.PENDING: "Хүлээгдэж буй",
    JobApplication.APPROVED: "Зөвшөөрсөн",
    JobApplication.REJECTED: "Татгалзсан",
}


class RegistrationSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=("job-seeker", "employer"))
    name = serializers.CharField(max_length=160)
    phone = serializers.CharField(max_length=32)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True, trim_whitespace=False)
    company = serializers.CharField(max_length=180, required=False, allow_blank=True, default="")
    register = serializers.CharField(max_length=32, required=False, allow_blank=True, default="")
    address = serializers.CharField(max_length=240, required=False, allow_blank=True, default="")
    location = serializers.CharField(max_length=180, required=False, allow_blank=True, default="Улаанбаатар хот")

    def validate_email(self, value):
        if get_user_model().objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Энэ и-мэйлээр бүртгэл үүссэн байна.")
        return value.lower()

    def validate(self, attrs):
        if attrs["role"] == "employer" and not attrs.get("company", "").strip():
            raise serializers.ValidationError({"company": "Байгууллагын нэрээ оруулна уу."})
        validate_password(attrs["password"])
        return attrs


class CoordinatesSerializer(serializers.Serializer):
    lat = serializers.FloatField(min_value=-90, max_value=90)
    lng = serializers.FloatField(min_value=-180, max_value=180)


class PinSerializer(serializers.Serializer):
    x = serializers.FloatField(min_value=0, max_value=100)
    y = serializers.FloatField(min_value=0, max_value=100)
    coordinates = CoordinatesSerializer()


class JobWriteSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=180)
    description = serializers.CharField(allow_blank=True, required=False, default="")
    company = serializers.CharField(max_length=180)
    kind = serializers.CharField(max_length=32)
    category = serializers.CharField(max_length=80, required=False, default="")
    salary = serializers.CharField(max_length=100)
    schedule = serializers.CharField(max_length=120)
    requiredPeople = serializers.IntegerField(source="required_people", min_value=1)
    requirements = serializers.CharField(allow_blank=True, required=False, default="")
    locationArea = serializers.CharField(source="location_area", max_length=120, allow_blank=True, required=False, default="")
    location = serializers.CharField(max_length=180)
    zipCode = serializers.CharField(source="zip_code", max_length=12, allow_blank=True, required=False, default="")
    pin = PinSerializer()

    def validate_kind(self, value):
        try:
            return KIND_LABELS[value]
        except KeyError as exc:
            raise serializers.ValidationError("Ажлын төрөл буруу байна.") from exc

    def validate(self, attrs):
        if attrs["kind"] == Job.SOLO:
            attrs["required_people"] = 1
        elif attrs["required_people"] < 2:
            raise serializers.ValidationError({"requiredPeople": "Багийн ажилд 2-оос доошгүй хүн шаардлагатай."})
        return attrs


class EmailBoundProfileSerializer(serializers.ModelSerializer):
    def validate_email(self, value):
        user = getattr(self.instance, "user", None)
        accounts = get_user_model().objects.filter(Q(email__iexact=value) | Q(username__iexact=value))
        if user is not None:
            accounts = accounts.exclude(pk=user.pk)
        if accounts.exists():
            raise serializers.ValidationError("Энэ и-мэйлээр өөр бүртгэл үүссэн байна.")
        return value.lower()

    def update(self, instance, validated_data):
        profile = super().update(instance, validated_data)
        if profile.user_id and "email" in validated_data:
            get_user_model().objects.filter(pk=profile.user_id).update(
                username=profile.email.lower(), email=profile.email.lower()
            )
        return profile


class EmployerProfileSerializer(EmailBoundProfileSerializer):
    class Meta:
        model = EmployerProfile
        fields = ("name", "phone", "email", "company", "register", "address")


DAY_NAMES = dict(Availability.DAYS)
DAY_NUMBERS = {label: number for number, label in Availability.DAYS}


class AvailabilitySerializer(serializers.ModelSerializer):
    day = serializers.CharField(source="day_of_week")
    start = serializers.TimeField(source="start_time", format="%H:%M", input_formats=["%H:%M"])
    end = serializers.TimeField(source="end_time", format="%H:%M", input_formats=["%H:%M"])

    class Meta:
        model = Availability
        fields = ("day", "enabled", "start", "end")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["day"] = DAY_NAMES[instance.day_of_week]
        return data

    def validate_day(self, value):
        try:
            return DAY_NUMBERS[value]
        except KeyError as exc:
            raise serializers.ValidationError("Долоо хоногийн өдрийг зөв сонгоно уу.") from exc

    def validate(self, attrs):
        if attrs["start_time"] >= attrs["end_time"]:
            raise serializers.ValidationError("Эхлэх цаг дуусах цагаас өмнө байна.")
        return attrs


class JobSeekerProfileSerializer(EmailBoundProfileSerializer):
    availability = AvailabilitySerializer(source="availability_slots", many=True, required=False)

    class Meta:
        model = JobSeekerProfile
        fields = ("name", "phone", "email", "location", "availability")

    def validate_availability(self, values):
        days = [item["day_of_week"] for item in values]
        if len(days) != len(set(days)):
            raise serializers.ValidationError("Нэг өдрийн хуваарийг давхар бүртгэж болохгүй.")
        return values

    def update(self, instance, validated_data):
        slots = validated_data.pop("availability_slots", serializers.empty)
        with transaction.atomic():
            profile = super().update(instance, validated_data)
            if slots is not serializers.empty:
                profile.availability_slots.all().delete()
                Availability.objects.bulk_create([
                    Availability(seeker=profile, **slot) for slot in slots
                ])
        return profile


class ApplicationCreateSerializer(serializers.Serializer):
    job_id = serializers.IntegerField(min_value=1)
    team_id = serializers.IntegerField(min_value=1, required=False)
    name = serializers.CharField(max_length=160)
    phone = serializers.CharField(max_length=32)
    email = serializers.EmailField(required=False, allow_blank=True, default="")
    age = serializers.IntegerField(required=False, min_value=14, max_value=100, allow_null=True)
    experience = serializers.CharField(required=False, allow_blank=True, default="")
    participant_count = serializers.IntegerField(required=False, min_value=1, default=1)


class TeamCreateSerializer(serializers.Serializer):
    team_name = serializers.CharField(max_length=120, trim_whitespace=True)

    def validate_team_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Багийн нэрээ оруулна уу.")
        return value.strip()


class TeamMemberDecisionSerializer(serializers.Serializer):
    member_status = serializers.ChoiceField(choices=("accepted", "rejected"))


class ApplicationStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=(STATUS_LABELS[JobApplication.APPROVED], STATUS_LABELS[JobApplication.REJECTED]))
