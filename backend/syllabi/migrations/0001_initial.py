import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Template",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255)),
                ("template_type", models.CharField(choices=[("nu", "Назарбаев Университеті"), ("kz_standard", "Қазақстан ЖОО стандарты"), ("ects", "ECTS стандарты"), ("custom", "Custom Template")], max_length=20, unique=True)),
                ("content", models.JSONField(default=dict, help_text="Шаблон құрылымы")),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "Шаблон",
                "verbose_name_plural": "Шаблондар",
            },
        ),
        migrations.CreateModel(
            name="Syllabus",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(blank=True, max_length=500)),
                ("course_name", models.CharField(max_length=500)),
                ("specialty", models.CharField(blank=True, max_length=255, verbose_name="Мамандық")),
                ("course_year", models.PositiveSmallIntegerField(default=1, verbose_name="Курс")),
                ("credits", models.PositiveSmallIntegerField(default=3)),
                ("semester", models.CharField(default="Күз", max_length=50)),
                ("language", models.CharField(choices=[("kk", "Қазақша"), ("ru", "Орысша"), ("en", "Ағылшынша")], default="kk", max_length=5)),
                ("description", models.TextField(blank=True, verbose_name="Пән сипаттамасы")),
                ("generated_content", models.JSONField(blank=True, default=dict)),
                ("is_generated", models.BooleanField(default=False)),
                ("generation_time_seconds", models.FloatField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("template", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="syllabi", to="syllabi.template")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="syllabi", to=settings.AUTH_USER_MODEL)),
            ],
            options={
                "verbose_name": "Силлабус",
                "verbose_name_plural": "Силлабустар",
                "ordering": ("-created_at",),
            },
        ),
        migrations.AddIndex(
            model_name="syllabus",
            index=models.Index(fields=["course_name"], name="syllabi_syl_course__idx"),
        ),
        migrations.AddIndex(
            model_name="syllabus",
            index=models.Index(fields=["specialty"], name="syllabi_syl_special_idx"),
        ),
        migrations.AddIndex(
            model_name="syllabus",
            index=models.Index(fields=["-created_at"], name="syllabi_syl_created_idx"),
        ),
    ]
