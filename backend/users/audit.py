from .models import AuditLog


class AuditMixin:
    audit_resource = ""

    def _write_audit(self, action, instance):
        request = getattr(self, "request", None)
        actor = request.user if request and request.user.is_authenticated else None
        ip_address = request.META.get("REMOTE_ADDR") if request else None
        AuditLog.objects.create(
            actor=actor,
            action=action,
            resource=self.audit_resource or instance.__class__.__name__,
            resource_id=str(getattr(instance, "pk", "")),
            ip_address=ip_address,
        )

    def perform_create(self, serializer):
        instance = serializer.save()
        self._write_audit("create", instance)

    def perform_update(self, serializer):
        instance = serializer.save()
        self._write_audit("update", instance)

    def perform_destroy(self, instance):
        self._write_audit("delete", instance)
        instance.delete()
