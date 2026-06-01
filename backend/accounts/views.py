from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsAdminRole
from .serializers import ProfileUpdateSerializer, RegisterSerializer, UserSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = (permissions.AllowAny,)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ProfileUpdateSerializer
        return UserSerializer

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = ProfileUpdateSerializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(instance).data)


class AdminUserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = (IsAdminRole,)
    queryset = User.objects.all().order_by("-date_joined")


class AdminStatsView(APIView):
    permission_classes = (IsAdminRole,)

    def get(self, request):
        from syllabi.models import Syllabus, Template

        from django.utils import timezone

        now = timezone.now()
        return Response({
            "users_total": User.objects.count(),
            "users_by_role": {
                role: User.objects.filter(role=role).count()
                for role, _ in User.Role.choices
            },
            "syllabi_total": Syllabus.objects.count(),
            "templates_total": Template.objects.count(),
            "syllabi_this_month": Syllabus.objects.filter(
                created_at__year=now.year,
                created_at__month=now.month,
            ).count(),
        })
