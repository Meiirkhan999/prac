from rest_framework import serializers

from .models import Syllabus, Template


class TemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Template
        fields = ("id", "name", "template_type", "content", "is_active")


class SyllabusListSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)
    template_name = serializers.CharField(source="template.name", read_only=True, allow_null=True)

    class Meta:
        model = Syllabus
        fields = (
            "id", "title", "course_name", "specialty", "course_year",
            "credits", "semester", "language", "is_generated",
            "template_name", "user_name", "created_at",
        )


class SyllabusDetailSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)
    instructor_username = serializers.CharField(source="user.username", read_only=True)
    template_name = serializers.CharField(source="template.name", read_only=True, allow_null=True)

    class Meta:
        model = Syllabus
        fields = (
            "id", "title", "course_name", "specialty", "course_year",
            "credits", "semester", "language", "description",
            "generated_content", "is_generated", "generation_time_seconds",
            "template", "template_name", "user", "user_name", "instructor_username",
            "created_at", "updated_at",
        )
        read_only_fields = (
            "generated_content", "is_generated", "generation_time_seconds",
            "user", "created_at", "updated_at",
        )


class SyllabusCreateSerializer(serializers.ModelSerializer):
    template_type = serializers.ChoiceField(
        choices=Template.TemplateType.choices,
        write_only=True,
        default=Template.TemplateType.KZ_STANDARD,
    )

    class Meta:
        model = Syllabus
        fields = (
            "course_name", "specialty", "course_year", "credits",
            "semester", "language", "description", "template_type",
        )

    def create(self, validated_data):
        template_type = validated_data.pop("template_type", Template.TemplateType.KZ_STANDARD)
        template = Template.objects.filter(template_type=template_type, is_active=True).first()
        validated_data["user"] = self.context["request"].user
        validated_data["template"] = template
        return super().create(validated_data)
