from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import AuditLog, Profile
from .serializers import AuditLogSerializer, ProfileSerializer, RegisterSerializer
from .audit import AuditMixin


class ProfileViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "profiles"
    queryset = Profile.objects.select_related("user").order_by("id")
    serializer_class = ProfileSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related("actor").order_by("-created_at")
    serializer_class = AuditLogSerializer


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(serializer.save(), status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    profile = Profile.objects.select_related("user").filter(user=request.user).first()
    return Response(
        {
            "user": {
                "id": request.user.id,
                "username": request.user.username,
                "email": request.user.email,
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
            },
            "profile": ProfileSerializer(profile).data if profile else None,
        }
    )
