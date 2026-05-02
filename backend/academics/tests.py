from datetime import date
from decimal import Decimal

from django.test import TestCase
from django.urls import reverse

from finance.models import FeeInvoice

from .models import AttendanceRecord, ClassRoom, Student, Subject, Teacher


class DashboardApiTests(TestCase):
    def setUp(self):
        class_room = ClassRoom.objects.create(name="Grade 10", section="A", capacity=30)
        Subject.objects.create(name="Mathematics", code="MATH-10", class_room=class_room)
        Teacher.objects.create(
            employee_id="EMP-TEST",
            full_name="Test Teacher",
            email="teacher@example.com",
            phone="123",
            specialization="Math",
            joining_date=date.today(),
            salary=Decimal("50000.00"),
        )
        student = Student.objects.create(
            admission_no="ADM-TEST",
            full_name="Test Student",
            gender="male",
            date_of_birth=date(2010, 1, 1),
            class_room=class_room,
            roll_number="1",
            parent_name="Test Parent",
            parent_phone="456",
        )
        AttendanceRecord.objects.create(student=student, date=date.today(), status="present")
        FeeInvoice.objects.create(
            invoice_no="INV-TEST",
            student=student,
            month="May 2026",
            tuition_fee=Decimal("1000.00"),
            due_date=date.today(),
        )

    def test_dashboard_returns_operational_summary(self):
        response = self.client.get(reverse("dashboard"), HTTP_HOST="localhost")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["totals"]["students"], 1)
        self.assertEqual(response.json()["attendance_rate"], 100)

# Create your tests here.
