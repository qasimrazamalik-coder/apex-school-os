from rest_framework.permissions import SAFE_METHODS, BasePermission


ROLE_RULES = {
    "admin": {"*"},
    "super_admin": {"*"},
    "principal": {"*"},
    "accountant": {"finance", "payments", "dashboard", "notices", "messages"},
    "teacher": {"students", "classes", "subjects", "attendance", "exams", "results", "assignments", "timetable", "library", "notices", "messages", "notifications", "dashboard"},
    "student": {"attendance", "results", "assignments", "timetable", "library", "notices", "messages", "notifications", "dashboard"},
    "parent": {"finance", "attendance", "results", "timetable", "notices", "messages", "notifications", "dashboard"},
}


class RolePermission(BasePermission):
    resource = ""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        profile = getattr(request.user, "profile", None)
        role = getattr(profile, "role", "")
        allowed = ROLE_RULES.get(role, set())
        return "*" in allowed or self.resource in allowed


def permission_for(resource):
    return type(f"{resource.title()}RolePermission", (RolePermission,), {"resource": resource})
