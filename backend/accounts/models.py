from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "student", "Студент"
        INSTRUCTOR = "instructor", "Оқытушы"
        ADMIN = "admin", "Әкімші"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT)
    specialty = models.CharField(max_length=255, blank=True, verbose_name="Мамандық")
    university = models.CharField(max_length=255, blank=True, verbose_name="Университет")
    phone = models.CharField(max_length=30, blank=True)

    class Meta:
        verbose_name = "Пайдаланушы"
        verbose_name_plural = "Пайдаланушылар"

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role})"
