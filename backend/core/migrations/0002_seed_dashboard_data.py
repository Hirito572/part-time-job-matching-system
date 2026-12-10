"""Load the sample records shown by the two dashboard prototypes."""

from datetime import timedelta

from django.db import migrations
from django.utils import timezone


def seed_dashboard_data(apps, schema_editor):
    EmployerProfile = apps.get_model("core", "EmployerProfile")
    JobSeekerProfile = apps.get_model("core", "JobSeekerProfile")
    Job = apps.get_model("core", "Job")
    JobApplication = apps.get_model("core", "JobApplication")
    db = schema_editor.connection.alias
    now = timezone.now()

    employer = EmployerProfile.objects.using(db).create(
        name="Бат-Эрдэнэ Наран",
        phone="9911 2233",
        email="bat-erdene@nomadstudio.mn",
        company="Номад Студио ХХК",
        register="6677889",
        address="СБД, 1-р хороо, Юнескогийн гудамж 28",
    )
    seeker = JobSeekerProfile.objects.using(db).create(
        name="Түмэнбаяр Бат-Эрдэнэ",
        phone="+976 9912 3456",
        email="baterdene.t@gmail.com",
        location="СБД, 8-р хороо",
        availability=[
            {"day": "Даваа", "enabled": True, "start": "18:00", "end": "23:00"},
            {"day": "Мягмар", "enabled": True, "start": "18:00", "end": "23:00"},
            {"day": "Лхагва", "enabled": False, "start": "18:00", "end": "23:00"},
            {"day": "Пүрэв", "enabled": True, "start": "18:00", "end": "23:00"},
            {"day": "Баасан", "enabled": True, "start": "18:00", "end": "23:00"},
            {"day": "Бямба", "enabled": True, "start": "09:00", "end": "18:00"},
            {"day": "Ням", "enabled": True, "start": "09:00", "end": "18:00"},
        ],
    )

    def add_job(*, days_ago=0, **values):
        job = Job.objects.using(db).create(**values)
        Job.objects.using(db).filter(pk=job.pk).update(created_at=now - timedelta(days=days_ago))
        return job

    event = add_job(
        employer=employer, title="Эвент зохион байгуулагч",
        description="Брэндийн нээлтийн эвентэд зочдыг угтаж, зохион байгуулалтын багт тусална.",
        company=employer.company, kind="team", category="Багийн ажил",
        salary="120,000₮ / өдөр", schedule="5-р сарын 24 · 10:00–19:00",
        required_people=6,
        requirements="Харилцааны соёлтой, цаг баримталдаг, багаар ажиллах чадвартай байх.",
        location_area="Сүхбаатар дүүрэг", location="Төв талбай", zip_code="14200",
        map_x=58, map_y=42, latitude=47.9189, longitude=106.9176, tone="cocoa", days_ago=2,
    )
    photography = add_job(
        employer=employer, title="Бүтээгдэхүүний зураг авалт",
        description="Онлайн дэлгүүрийн бүтээгдэхүүний цэвэр, минимал зураг авна.",
        company=employer.company, kind="solo", category="Маркетинг",
        salary="250,000₮ / ажил", schedule="5-р сарын 27 · 11:00–17:00",
        required_people=1,
        requirements="Бүтээгдэхүүний зураг авалтын туршлагатай, өөрийн камертай байх.",
        location_area="Хан-Уул дүүрэг", location="Зайсангийн гудамж 12", zip_code="17023",
        map_x=65, map_y=68, latitude=47.8865, longitude=106.909, tone="sand", days_ago=1,
    )
    writing = add_job(
        employer=employer, title="Контент бичигч",
        description="Сошиал сувгийн богино нийтлэл, бүтээгдэхүүний тайлбар боловсруулна.",
        company=employer.company, kind="solo", category="Маркетинг",
        salary="80,000₮ / өдөр", schedule="Даваа–Баасан · Уян хатан",
        required_people=1,
        requirements="Монгол хэлний найруулга сайтай, контент бичих туршлагатай байх.",
        location_area="Сүхбаатар дүүрэг", location="Олимпын гудамж 8", zip_code="14210",
        map_x=38, map_y=35, latitude=47.9138, longitude=106.9265, tone="olive", days_ago=3,
    )

    solo_jobs = [
        ("Кофе шопын бариста", "Ulaanbaatar Coffee", "Үйлчилгээ", "12,000₮ / цаг", "СБД, 1-р хороо", "18:00–23:00", 47.9230, 106.9177, "UC", "cocoa"),
        ("Худалдааны зөвлөх", "Nomin Holding", "Худалдаа", "10,500₮ / цаг", "ЧД, 4-р хороо", "17:00–22:00", 47.9260, 106.9060, "N", "olive"),
        ("Сошиал медиа туслах", "M Studio Agency", "Маркетинг", "1,200,000₮ / сар", "ХУД, Зайсан", "Уян хатан, 4 цаг", 47.8870, 106.9550, "M", "sand"),
        ("Агуулахын туслах", "Shoppy.mn", "Ложистик", "13,000₮ / цаг", "БГД, 20-р хороо", "Бямба, Ням 09:00–18:00", 47.9060, 106.8950, "S", "caramel"),
        ("Оройн ээлжийн касс", "CU Mongolia", "Үйлчилгээ", "11,000₮ / цаг", "СБД, 8-р хороо", "19:00–00:00", 47.9230, 106.9420, "CU", "sage"),
    ]
    public_jobs = []
    for title, company, category, salary, location, schedule, lat, lng, logo, tone in solo_jobs:
        public_jobs.append(add_job(
            title=title, description="Үйлчлүүлэгчдэд үйлчилж, байгууллагын өдөр тутмын ажилд тусална.",
            company=company, kind="solo", category=category, salary=salary,
            schedule=schedule, required_people=1, requirements="18 нас хүрсэн, цаг баримталдаг байх.",
            location_area=location, location=location, latitude=lat, longitude=lng,
            logo=logo, tone=tone,
        ))

    team_jobs = [
        ("Эвент угсралтын баг", "Event Mongolia", "6-р сарын 22–23", "180,000₮ / өдөр", 8, 5, ["Багаар ажиллах", "Хариуцлагатай"], 47.920, 106.928),
        ("Бараа тооллогын баг", "Market Research LLC", "6-р сарын 28", "120,000₮ / өдөр", 12, 7, ["Нягт нямбай", "18+ нас"], 47.910, 106.910),
        ("Наадмын үйлчилгээний баг", "Nomad Catering", "7-р сарын 10–13", "150,000₮ / өдөр", 20, 14, ["Харилцаа сайтай", "Туршлага шаардахгүй"], 47.900, 106.930),
    ]
    for title, company, schedule, salary, people, registered, requirements, lat, lng in team_jobs:
        add_job(
            title=title, description="Тодорхой хугацаанд багаар хамтран ажиллах түр ажлын байр.",
            company=company, kind="team", category="Багийн ажил", salary=salary,
            schedule=schedule, required_people=people, registered_people=registered,
            requirements="; ".join(requirements), location_area="Улаанбаатар хот",
            location="Улаанбаатар хот", latitude=lat, longitude=lng,
            logo="БАГ", tone="caramel",
        )

    def make_snapshot(job):
        return {
            "title": job.title, "company": job.company,
            "kind": "Багаар хийх ажил" if job.kind == "team" else "Ганцаараа хийх ажил",
            "schedule": job.schedule, "salary": job.salary,
            "description": job.description, "requirements": job.requirements,
            "locationArea": job.location_area, "location": job.location,
            "zipCode": job.zip_code, "requiredPeople": job.required_people,
            "pin": {"x": job.map_x, "y": job.map_y,
                    "coordinates": {"lat": job.latitude, "lng": job.longitude}},
        }

    employer_candidates = [
        ("Ану Наран", event, "9912 4587", "Эвент зохион байгуулалтаар 2 жил ажилласан", 3, "pending", "#DF9E68"),
        ("Төгөлдөр Бат", photography, "8810 3245", "Бүтээгдэхүүний зураг авалтын 14 төсөлтэй", 1, "pending", "#899A77"),
        ("Саруул Энх", event, "9904 1162", "Оюутны 6 арга хэмжээ зохион байгуулсан", 5, "approved", "#A37C65"),
        ("Мишээл Ариун", writing, "8600 2971", "Копирайтер, редактороор 1.5 жил ажилласан", 1, "rejected", "#827D9B"),
        ("Билгүүн Зориг", photography, "9501 8304", "Freelance гэрэл зурагчин", 1, "pending", "#78949C"),
    ]
    for days_ago, (name, job, phone, experience, participants, state, color) in enumerate(employer_candidates):
        JobApplication.objects.using(db).create(
            job=job, employer=employer, name=name, phone=phone,
            experience=experience, participant_count=participants,
            status=state, color=color, job_snapshot=make_snapshot(job),
        )

    JobApplication.objects.using(db).create(
        job=public_jobs[1], applicant=seeker, name=seeker.name,
        phone=seeker.phone, email=seeker.email,
        experience="Худалдааны зөвлөхийн ажлыг сонирхож байна.",
        participant_count=1, status="pending", job_snapshot=make_snapshot(public_jobs[1]),
    )


def remove_dashboard_data(apps, schema_editor):
    EmployerProfile = apps.get_model("core", "EmployerProfile")
    JobSeekerProfile = apps.get_model("core", "JobSeekerProfile")
    JobApplication = apps.get_model("core", "JobApplication")
    JobApplication.objects.using(schema_editor.connection.alias).all().delete()
    EmployerProfile.objects.using(schema_editor.connection.alias).all().delete()
    JobSeekerProfile.objects.using(schema_editor.connection.alias).all().delete()


class Migration(migrations.Migration):
    dependencies = [("core", "0001_initial")]

    operations = [migrations.RunPython(seed_dashboard_data, remove_dashboard_data)]
