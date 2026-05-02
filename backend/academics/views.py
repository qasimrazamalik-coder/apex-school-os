from io import BytesIO

from django.db.models import Avg, Count, Q, Sum
from django.http import FileResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from finance.models import FeeInvoice
from communications.models import Notice
from users.permissions import permission_for
from users.audit import AuditMixin

from .models import Assignment, AttendanceRecord, BookIssue, ClassRoom, Exam, LibraryBook, Result, Student, Subject, Teacher, TimetableEntry, TransportRoute
from .serializers import (
    AssignmentSerializer,
    AttendanceRecordSerializer,
    BookIssueSerializer,
    ClassRoomSerializer,
    ExamSerializer,
    LibraryBookSerializer,
    ResultSerializer,
    StudentSerializer,
    SubjectSerializer,
    TeacherSerializer,
    TimetableEntrySerializer,
    TransportRouteSerializer,
)


class ClassRoomViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "classes"
    queryset = ClassRoom.objects.all().order_by("id")
    serializer_class = ClassRoomSerializer
    permission_classes = [permission_for("classes")]
    search_fields = ("name", "section", "room_number")
    ordering_fields = ("id", "name", "section", "capacity")


class SubjectViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "subjects"
    queryset = Subject.objects.select_related("class_room").order_by("id")
    serializer_class = SubjectSerializer
    permission_classes = [permission_for("subjects")]
    search_fields = ("name", "code", "class_room__name")
    ordering_fields = ("id", "name", "code")


class TeacherViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "teachers"
    queryset = Teacher.objects.prefetch_related("subjects").order_by("id")
    serializer_class = TeacherSerializer
    permission_classes = [permission_for("teachers")]
    search_fields = ("full_name", "employee_id", "email", "specialization")
    ordering_fields = ("id", "full_name", "joining_date", "salary")


class StudentViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "students"
    queryset = Student.objects.select_related("class_room").order_by("id")
    serializer_class = StudentSerializer
    permission_classes = [permission_for("students")]
    search_fields = ("full_name", "admission_no", "parent_phone")
    ordering_fields = ("id", "full_name", "admission_no", "roll_number", "created_at")

    @action(detail=True, methods=["get"])
    def report_card(self, request, pk=None):
        student = self.get_object()
        results = Result.objects.select_related("exam", "exam__subject").filter(student=student)
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        pdf.setFont("Helvetica-Bold", 18)
        pdf.drawString(72, 735, "Apex School OS - Report Card")
        pdf.setFont("Helvetica", 11)
        pdf.drawString(72, 705, f"Student: {student.full_name}")
        pdf.drawString(72, 685, f"Admission No: {student.admission_no}")
        pdf.drawString(72, 665, f"Class: {student.class_room}")
        y = 625
        pdf.setFont("Helvetica-Bold", 11)
        pdf.drawString(72, y, "Exam")
        pdf.drawString(260, y, "Subject")
        pdf.drawString(410, y, "Marks")
        pdf.setFont("Helvetica", 11)
        for result in results:
            y -= 24
            pdf.drawString(72, y, result.exam.title)
            pdf.drawString(260, y, result.exam.subject.name)
            pdf.drawString(410, y, f"{result.marks_obtained}/{result.exam.total_marks}")
        pdf.showPage()
        pdf.save()
        buffer.seek(0)
        return FileResponse(buffer, as_attachment=True, filename=f"{student.admission_no}-report-card.pdf")


class AttendanceRecordViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "attendance"
    queryset = AttendanceRecord.objects.select_related("student").order_by("-date", "id")
    serializer_class = AttendanceRecordSerializer
    permission_classes = [permission_for("attendance")]
    search_fields = ("student__full_name", "status", "remarks")
    ordering_fields = ("id", "date", "status")

    @action(detail=False, methods=["post"])
    def bulk_mark(self, request):
        class_room_id = request.data.get("class_room")
        date_value = request.data.get("date")
        status_value = request.data.get("status", AttendanceRecord.Status.PRESENT)
        remarks = request.data.get("remarks", "")
        students = Student.objects.filter(class_room_id=class_room_id, is_active=True)
        records = []
        for student in students:
            record, _ = AttendanceRecord.objects.update_or_create(
                student=student,
                date=date_value,
                defaults={"status": status_value, "remarks": remarks},
            )
            records.append(record)
        return Response({"created_or_updated": len(records)}, status=status.HTTP_201_CREATED)


class ExamViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "exams"
    queryset = Exam.objects.select_related("class_room", "subject").order_by("id")
    serializer_class = ExamSerializer
    permission_classes = [permission_for("exams")]
    search_fields = ("title", "subject__name", "class_room__name")
    ordering_fields = ("id", "exam_date", "total_marks")


class ResultViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "results"
    queryset = Result.objects.select_related("exam", "student").order_by("id")
    serializer_class = ResultSerializer
    permission_classes = [permission_for("results")]
    search_fields = ("student__full_name", "exam__title", "teacher_note")
    ordering_fields = ("id", "marks_obtained", "created_at")

    @action(detail=False, methods=["post"])
    def bulk_enter(self, request):
        exam_id = request.data.get("exam")
        marks = request.data.get("marks", [])
        saved = 0
        for item in marks:
            Result.objects.update_or_create(
                exam_id=exam_id,
                student_id=item.get("student"),
                defaults={"marks_obtained": item.get("marks_obtained", 0), "teacher_note": item.get("teacher_note", "")},
            )
            saved += 1
        return Response({"saved": saved}, status=status.HTTP_201_CREATED)


class AssignmentViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "assignments"
    queryset = Assignment.objects.select_related("class_room", "subject", "teacher").order_by("id")
    serializer_class = AssignmentSerializer
    permission_classes = [permission_for("assignments")]
    search_fields = ("title", "description", "subject__name", "teacher__full_name")
    ordering_fields = ("id", "due_date", "created_at")


class LibraryBookViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "library"
    queryset = LibraryBook.objects.all().order_by("id")
    serializer_class = LibraryBookSerializer
    permission_classes = [permission_for("library")]
    search_fields = ("isbn", "title", "author", "category")
    ordering_fields = ("id", "title", "available_copies")


class BookIssueViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "book_issues"
    queryset = BookIssue.objects.select_related("book", "student").order_by("id")
    serializer_class = BookIssueSerializer
    permission_classes = [permission_for("library")]


class TransportRouteViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "transport"
    queryset = TransportRoute.objects.all().order_by("id")
    serializer_class = TransportRouteSerializer
    permission_classes = [permission_for("transport")]
    search_fields = ("route_name", "vehicle_no", "driver_name", "stops")
    ordering_fields = ("id", "route_name", "monthly_fee")


class TimetableEntryViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "timetable"
    queryset = TimetableEntry.objects.select_related("class_room", "subject", "teacher").order_by("weekday", "period_no")
    serializer_class = TimetableEntrySerializer
    permission_classes = [permission_for("timetable")]
    search_fields = ("class_room__name", "subject__name", "teacher__full_name", "room_number")
    ordering_fields = ("weekday", "period_no", "starts_at")


@api_view(["GET"])
@permission_classes([AllowAny])
def dashboard(request):
    return Response(get_dashboard_data())


def get_dashboard_data():
    attendance_total = AttendanceRecord.objects.count()
    present_count = AttendanceRecord.objects.filter(status=AttendanceRecord.Status.PRESENT).count()
    attendance_rate = round((present_count / attendance_total) * 100, 1) if attendance_total else 0
    fee_summary = FeeInvoice.objects.aggregate(
        collected=Sum("payments__amount"),
        pending=Sum("tuition_fee", filter=Q(status__in=["due", "overdue"])),
    )
    top_classes = (
        ClassRoom.objects.annotate(student_count=Count("students"))
        .order_by("-student_count")
        .values("name", "section", "student_count")[:5]
    )
    result_average = Result.objects.aggregate(avg=Avg("marks_obtained"))["avg"] or 0
    return {
        "totals": {
            "students": Student.objects.filter(is_active=True).count(),
            "teachers": Teacher.objects.count(),
            "classes": ClassRoom.objects.count(),
            "subjects": Subject.objects.count(),
        },
        "attendance_rate": attendance_rate,
        "fee_collected": fee_summary["collected"] or 0,
        "fee_pending": fee_summary["pending"] or 0,
        "average_marks": round(float(result_average), 1),
        "recent_notices": list(
            Notice.objects.values("title", "audience", "priority", "publish_at")[:4]
        ),
        "top_classes": list(top_classes),
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def portal_summary(request):
    dashboard_data = get_dashboard_data()
    return Response(
        {
            "admin": {
                "pending_fees": FeeInvoice.objects.filter(status__in=["due", "overdue"]).count(),
                "low_attendance_students": AttendanceRecord.objects.filter(status="absent").values("student").distinct().count(),
            },
            "teacher": {
                "assignments": Assignment.objects.count(),
                "exams": Exam.objects.count(),
                "messages": 3,
            },
            "student": {
                "attendance_rate": dashboard_data["attendance_rate"],
                "assignments_due": Assignment.objects.filter(is_published=True).count(),
                "average_marks": dashboard_data["average_marks"],
            },
            "parent": {
                "latest_notice": Notice.objects.values("title").first(),
                "pending_invoices": FeeInvoice.objects.filter(status__in=["due", "overdue"]).count(),
            },
            "integrations": {
                "face_recognition": "Ready for OpenCV camera integration",
                "qr_attendance": "Ready for QR scanner/mobile camera flow",
                "online_payments": "Ready for Stripe/JazzCash/EasyPaisa provider keys",
                "realtime": "Ready for Django Channels and Redis",
            },
        }
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok"})

# Create your views here.
