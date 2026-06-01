from django.contrib import admin
from .models import Syllabus, Template


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ("name", "template_type", "is_active")


@admin.register(Syllabus)
class SyllabusAdmin(admin.ModelAdmin):
    list_display = ("course_name", "user", "credits", "semester", "is_generated", "created_at")
    list_filter = ("is_generated", "language", "semester")
    search_fields = ("course_name", "specialty", "user__username")
