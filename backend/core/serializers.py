"""Request serializers and dashboard profile payloads."""

from rest_framework import serializers

from .models import EmployerProfile, Job, JobApplication, JobSeekerProfile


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


class EmployerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployerProfile
        fields = ("name", "phone", "email", "company", "register", "address")


class JobSeekerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobSeekerProfile
        fields = ("name", "phone", "email", "location", "availability")


class ApplicationCreateSerializer(serializers.Serializer):
    job_id = serializers.IntegerField(min_value=1)
    name = serializers.CharField(max_length=160)
    phone = serializers.CharField(max_length=32)
    email = serializers.EmailField(required=False, allow_blank=True, default="")
    age = serializers.IntegerField(required=False, min_value=14, max_value=100, allow_null=True)
    experience = serializers.CharField(required=False, allow_blank=True, default="")
    participant_count = serializers.IntegerField(required=False, min_value=1, default=1)


class ApplicationStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=STATUS_LABELS.values())
