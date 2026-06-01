from django.db.models import Q
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_service import generate_syllabus_content
from .export_service import export_docx, export_pdf
from .models import Syllabus, Template
from .serializers import (
    SyllabusCreateSerializer,
    SyllabusDetailSerializer,
    SyllabusListSerializer,
    TemplateSerializer,
)


class PublicHealthView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        return Response({
            "name": "AutoSyllabus API",
            "tagline": "AI арқылы силлабус генераторы",
            "version": "2.0.0",
        })


class TemplateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Template.objects.filter(is_active=True)
    serializer_class = TemplateSerializer
    permission_classes = (permissions.AllowAny,)


class SyllabusViewSet(viewsets.ModelViewSet):
    filterset_fields = ["language", "semester", "course_year"]
    search_fields = ["course_name", "specialty", "title", "description", "user__username", "user__first_name"]
    ordering_fields = ["created_at", "course_name", "credits"]

    def get_queryset(self):
        qs = Syllabus.objects.select_related("user", "template")
        user = self.request.user
        if not user.is_authenticated:
            return qs.none()
        if user.is_staff or getattr(user, "role", "") == "admin":
            instructor = self.request.query_params.get("instructor")
            if instructor:
                qs = qs.filter(Q(user__username__icontains=instructor) | Q(user__email__icontains=instructor))
            return qs
        return qs.filter(user=user)

    def get_serializer_class(self):
        if self.action == "list":
            return SyllabusListSerializer
        if self.action == "create":
            return SyllabusCreateSerializer
        return SyllabusDetailSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def generate(self, request, pk=None):
        syllabus = self.get_object()
        template_name = syllabus.template.name if syllabus.template else "Қазақстан ЖОО"

        data = {
            "course_name": syllabus.course_name,
            "specialty": syllabus.specialty,
            "course_year": syllabus.course_year,
            "credits": syllabus.credits,
            "semester": syllabus.semester,
            "language": syllabus.language,
            "description": syllabus.description,
        }
        content, elapsed = generate_syllabus_content(data, template_name)
        syllabus.generated_content = content
        syllabus.is_generated = True
        syllabus.generation_time_seconds = round(elapsed, 2)
        syllabus.save()

        return Response(SyllabusDetailSerializer(syllabus).data)

    @action(detail=True, methods=["get"])
    def export(self, request, pk=None):
        syllabus = self.get_object()
        if not syllabus.is_generated:
            return Response({"detail": "Алдымен силлабусты генерациялаңыз"}, status=400)

        fmt = request.query_params.get("format", "pdf")
        if fmt == "docx":
            path = export_docx(syllabus)
            content_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        else:
            path = export_pdf(syllabus)
            content_type = "application/pdf"

        return FileResponse(open(path, "rb"), as_attachment=True, filename=path.name, content_type=content_type)


class DemoGenerateView(APIView):
    """Public demo — no auth required for landing page."""
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        data = request.data
        required = ["course_name"]
        if not all(data.get(f) for f in required):
            return Response({"detail": "course_name міндетті"}, status=400)

        content, elapsed = generate_syllabus_content(
            {
                "course_name": data.get("course_name", "Demo Course"),
                "specialty": data.get("specialty", ""),
                "course_year": int(data.get("course_year", 1)),
                "credits": int(data.get("credits", 3)),
                "semester": data.get("semester", "Күз"),
                "language": data.get("language", "kk"),
                "description": data.get("description", ""),
            },
            template_name="Demo",
        )
        return Response({
            "generated_content": content,
            "generation_time_seconds": round(elapsed, 2),
        })
