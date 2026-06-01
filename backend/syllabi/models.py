from django.conf import settings
from django.db import models


class Template(models.Model):
    class TemplateType(models.TextChoices):
        NU = "nu", "Назарбаев Университеті"
        KZ_STANDARD = "kz_standard", "Қазақстан ЖОО стандарты"
        ECTS = "ects", "ECTS стандарты"
        CUSTOM = "custom", "Custom Template"

    name = models.CharField(max_length=255)
    template_type = models.CharField(max_length=20, choices=TemplateType.choices, unique=True)
    content = models.JSONField(default=dict, help_text="Шаблон құрылымы")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Шаблон"
        verbose_name_plural = "Шаблондар"

    def __str__(self):
        return self.name


class Syllabus(models.Model):
    class Language(models.TextChoices):
        KK = "kk", "Қазақша"
        RU = "ru", "Орысша"
        EN = "en", "Ағылшынша"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="syllabi",
    )
    template = models.ForeignKey(
        Template,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="syllabi",
    )

    title = models.CharField(max_length=500, blank=True)
    course_name = models.CharField(max_length=500)
    specialty = models.CharField(max_length=255, blank=True, verbose_name="Мамандық")
    course_year = models.PositiveSmallIntegerField(default=1, verbose_name="Курс")
    credits = models.PositiveSmallIntegerField(default=3)
    semester = models.CharField(max_length=50, default="Күз")
    language = models.CharField(max_length=5, choices=Language.choices, default=Language.KK)
    description = models.TextField(blank=True, verbose_name="Пән сипаттамасы")

    generated_content = models.JSONField(default=dict, blank=True)
    is_generated = models.BooleanField(default=False)
    generation_time_seconds = models.FloatField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Силлабус"
        verbose_name_plural = "Силлабустар"
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["course_name"]),
            models.Index(fields=["specialty"]),
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self):
        return self.title or self.course_name

    def save(self, *args, **kwargs):
        if not self.title:
            self.title = f"{self.course_name} — {self.semester}"
        super().save(*args, **kwargs)
