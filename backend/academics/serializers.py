from rest_framework import serializers

from .models import (
    Assignment,
    AttendanceRecord,
    BookIssue,
    ClassRoom,
    Exam,
    LibraryBook,
    Result,
    Student,
    Subject,
    Teacher,
    TimetableEntry,
    TransportRoute,
)


class ClassRoomSerializer(serializers.ModelSerializer):
    student_count = serializers.IntegerField(source="students.count", read_only=True)

    class Meta:
        model = ClassRoom
        fields = "__all__"


class SubjectSerializer(serializers.ModelSerializer):
    class_room_name = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = "__all__"

    def get_class_room_name(self, obj):
        return str(obj.class_room)


class TeacherSerializer(serializers.ModelSerializer):
    class Meta:
        model = Teacher
        fields = "__all__"


class StudentSerializer(serializers.ModelSerializer):
    class_room_label = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = "__all__"

    def get_class_room_label(self, obj):
        return str(obj.class_room)


class AttendanceRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.full_name", read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = "__all__"


class ExamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Exam
        fields = "__all__"


class ResultSerializer(serializers.ModelSerializer):
    percentage = serializers.FloatField(read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    exam_title = serializers.CharField(source="exam.title", read_only=True)

    class Meta:
        model = Result
        fields = "__all__"


class AssignmentSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)

    class Meta:
        model = Assignment
        fields = "__all__"


class LibraryBookSerializer(serializers.ModelSerializer):
    class Meta:
        model = LibraryBook
        fields = "__all__"


class BookIssueSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source="book.title", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)

    class Meta:
        model = BookIssue
        fields = "__all__"


class TransportRouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransportRoute
        fields = "__all__"


class TimetableEntrySerializer(serializers.ModelSerializer):
    class_room_name = serializers.CharField(source="class_room.__str__", read_only=True)
    subject_name = serializers.CharField(source="subject.name", read_only=True)
    teacher_name = serializers.CharField(source="teacher.full_name", read_only=True)
    weekday_label = serializers.CharField(source="get_weekday_display", read_only=True)

    class Meta:
        model = TimetableEntry
        fields = "__all__"
