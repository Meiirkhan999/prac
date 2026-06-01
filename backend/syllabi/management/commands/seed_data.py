from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from syllabi.models import Template

User = get_user_model()

TEMPLATES = [
    {
        "name": "Назарбаев Университеті",
        "template_type": "nu",
        "content": {
            "sections": ["course_info", "objectives", "outcomes", "weekly_plan", "assessment", "literature", "policies"],
            "style": "nu",
            "grading": "letter",
        },
    },
    {
        "name": "Қазақстан ЖОО стандарты",
        "template_type": "kz_standard",
        "content": {
            "sections": ["course_info", "objectives", "outcomes", "weekly_plan", "assessment", "literature"],
            "style": "kz",
            "grading": "100_point",
        },
    },
    {
        "name": "ECTS стандарты",
        "template_type": "ects",
        "content": {
            "sections": ["ects_credits", "learning_outcomes", "content", "assessment", "literature"],
            "style": "ects",
            "grading": "ects",
        },
    },
    {
        "name": "Custom Template",
        "template_type": "custom",
        "content": {
            "sections": ["custom"],
            "style": "flexible",
        },
    },
]


class Command(BaseCommand):
    help = "Seed templates and demo users"

    def handle(self, *args, **options):
        for t in TEMPLATES:
            Template.objects.update_or_create(
                template_type=t["template_type"],
                defaults={"name": t["name"], "content": t["content"], "is_active": True},
            )
        self.stdout.write(self.style.SUCCESS(f"Templates: {Template.objects.count()}"))

        demos = [
            ("admin", "admin@autosyllabus.kz", User.Role.ADMIN, True),
            ("instructor", "teacher@autosyllabus.kz", User.Role.INSTRUCTOR, False),
            ("student", "student@autosyllabus.kz", User.Role.STUDENT, False),
        ]
        for username, email, role, is_staff in demos:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": email, "role": role, "is_staff": is_staff, "first_name": username.title()},
            )
            if created or not user.has_usable_password():
                user.set_password("demo123")
                user.role = role
                user.is_staff = is_staff
                user.save()
        self.stdout.write(self.style.SUCCESS("Demo users ready (password: demo123)"))
