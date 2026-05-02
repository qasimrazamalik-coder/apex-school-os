from django.contrib import admin

from .models import AuditLog, Profile

admin.site.register([Profile, AuditLog])

# Register your models here.
