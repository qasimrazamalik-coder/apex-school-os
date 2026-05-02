from django.contrib import admin

from .models import Message, Notice, Notification

admin.site.register([Notice, Message, Notification])

# Register your models here.
