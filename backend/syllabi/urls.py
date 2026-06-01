from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import DemoGenerateView, PublicHealthView, SyllabusViewSet, TemplateViewSet

router = DefaultRouter()
router.register("templates", TemplateViewSet, basename="templates")
router.register("syllabi", SyllabusViewSet, basename="syllabi")

urlpatterns = [
    path("health/", PublicHealthView.as_view()),
    path("demo/generate/", DemoGenerateView.as_view()),
    path("", include(router.urls)),
]
