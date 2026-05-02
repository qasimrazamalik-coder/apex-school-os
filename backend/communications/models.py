from django.db import models


class Notice(models.Model):
    class Audience(models.TextChoices):
        ALL = "all", "All"
        STUDENTS = "students", "Students"
        PARENTS = "parents", "Parents"
        TEACHERS = "teachers", "Teachers"
        STAFF = "staff", "Staff"

    title = models.CharField(max_length=160)
    body = models.TextField()
    audience = models.CharField(max_length=20, choices=Audience.choices, default=Audience.ALL)
    priority = models.CharField(max_length=20, choices=(("normal", "Normal"), ("high", "High"), ("urgent", "Urgent")), default="normal")
    publish_at = models.DateTimeField()
    expires_at = models.DateTimeField(blank=True, null=True)
    is_pinned = models.BooleanField(default=False)

    class Meta:
        ordering = ["-is_pinned", "-publish_at"]
        indexes = [
            models.Index(fields=["audience", "priority"]),
            models.Index(fields=["publish_at"]),
        ]

    def __str__(self):
        return self.title


class Message(models.Model):
    sender_name = models.CharField(max_length=120)
    recipient_name = models.CharField(max_length=120)
    channel = models.CharField(max_length=30, choices=(("parent", "Parent"), ("teacher", "Teacher"), ("student", "Student"), ("admin", "Admin")), default="parent")
    subject = models.CharField(max_length=160)
    body = models.TextField()
    is_read = models.BooleanField(default=False)
    sent_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-sent_at"]

    def __str__(self):
        return self.subject


class Notification(models.Model):
    title = models.CharField(max_length=160)
    body = models.TextField()
    target_role = models.CharField(max_length=32, blank=True)
    is_read = models.BooleanField(default=False)
    action_url = models.CharField(max_length=220, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
