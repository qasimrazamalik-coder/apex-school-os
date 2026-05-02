from rest_framework import viewsets

from users.permissions import permission_for
from users.audit import AuditMixin

from .models import Message, Notice, Notification
from .serializers import MessageSerializer, NoticeSerializer, NotificationSerializer


class NoticeViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "notices"
    queryset = Notice.objects.all()
    serializer_class = NoticeSerializer
    permission_classes = [permission_for("notices")]
    search_fields = ("title", "body", "audience", "priority")
    ordering_fields = ("id", "publish_at", "priority", "is_pinned")


class MessageViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "messages"
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [permission_for("messages")]
    search_fields = ("sender_name", "recipient_name", "subject", "body")
    ordering_fields = ("id", "sent_at", "is_read")


class NotificationViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "notifications"
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [permission_for("notifications")]
    search_fields = ("title", "body", "target_role")
    ordering_fields = ("id", "created_at", "is_read")

# Create your views here.
