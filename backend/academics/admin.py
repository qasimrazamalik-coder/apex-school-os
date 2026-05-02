from django.contrib import admin

from .models import Assignment, AttendanceRecord, BookIssue, ClassRoom, Exam, LibraryBook, Result, Student, Subject, Teacher, TimetableEntry, TransportRoute

admin.site.register([ClassRoom, Subject, Teacher, Student, AttendanceRecord, Exam, Result, Assignment, TimetableEntry, LibraryBook, BookIssue, TransportRoute])

# Register your models here.
