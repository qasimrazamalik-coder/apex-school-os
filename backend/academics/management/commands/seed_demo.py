from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from academics.models import AttendanceRecord, ClassRoom, Exam, LibraryBook, Result, Student, Subject, Teacher, TimetableEntry, TransportRoute
from communications.models import Message, Notice, Notification
from finance.models import FeeInvoice, Payment
from users.models import Profile


class Command(BaseCommand):
    help = "Create demo users and school data for local development."

    def handle(self, *args, **options):
        admin, created = User.objects.get_or_create(
            username="admin",
            defaults={"email": "admin@school.local", "is_staff": True, "is_superuser": True},
        )
        if created:
            admin.set_password("admin12345")
            admin.save()
        Profile.objects.get_or_create(user=admin, defaults={"role": Profile.Role.SUPER_ADMIN, "phone": "+92 300 0000000"})

        class_a, _ = ClassRoom.objects.get_or_create(name="Grade 10", section="A", defaults={"room_number": "B-204", "capacity": 36})
        class_b, _ = ClassRoom.objects.get_or_create(name="Grade 9", section="B", defaults={"room_number": "A-102", "capacity": 34})

        math, _ = Subject.objects.get_or_create(code="MATH-10", defaults={"name": "Mathematics", "class_room": class_a})
        science, _ = Subject.objects.get_or_create(code="SCI-09", defaults={"name": "Science", "class_room": class_b})

        teacher, _ = Teacher.objects.get_or_create(
            employee_id="EMP-001",
            defaults={
                "full_name": "Ayesha Khan",
                "email": "ayesha.khan@school.local",
                "phone": "+92 301 1111111",
                "specialization": "STEM Education",
                "joining_date": date.today() - timedelta(days=700),
                "salary": Decimal("95000.00"),
            },
        )
        teacher.subjects.set([math, science])

        students = []
        for index, name in enumerate(["Hamza Ali", "Maira Siddiqui", "Zain Malik", "Sara Ahmed", "Usman Tariq"], start=1):
            student, _ = Student.objects.get_or_create(
                admission_no=f"ADM-2026-{index:03d}",
                defaults={
                    "full_name": name,
                    "gender": "female" if name.startswith(("Maira", "Sara")) else "male",
                    "date_of_birth": date(2010, index, min(index + 4, 28)),
                    "class_room": class_a if index <= 3 else class_b,
                    "roll_number": str(index),
                    "parent_name": f"Parent of {name}",
                    "parent_phone": f"+92 300 55555{index:02d}",
                    "address": "Model Town, Lahore",
                },
            )
            students.append(student)

        for day_offset in range(8):
            for index, student in enumerate(students):
                status = "absent" if (index + day_offset) % 7 == 0 else "present"
                AttendanceRecord.objects.get_or_create(
                    student=student,
                    date=date.today() - timedelta(days=day_offset),
                    defaults={"status": status},
                )

        exam, _ = Exam.objects.get_or_create(
            title="Mid Term Mathematics",
            class_room=class_a,
            subject=math,
            defaults={"exam_date": date.today() + timedelta(days=20), "total_marks": 100},
        )
        for index, student in enumerate(students[:3], start=1):
            Result.objects.get_or_create(exam=exam, student=student, defaults={"marks_obtained": Decimal(76 + index * 4)})

        for index, student in enumerate(students, start=1):
            invoice, _ = FeeInvoice.objects.get_or_create(
                invoice_no=f"FEE-2026-05-{index:03d}",
                defaults={
                    "student": student,
                    "month": "May 2026",
                    "tuition_fee": Decimal("12000.00"),
                    "transport_fee": Decimal("2500.00") if index % 2 == 0 else Decimal("0.00"),
                    "discount": Decimal("1000.00") if index == 2 else Decimal("0.00"),
                    "due_date": date.today() + timedelta(days=10),
                    "status": "paid" if index <= 2 else "due",
                },
            )
            if invoice.status == "paid":
                Payment.objects.get_or_create(invoice=invoice, amount=invoice.total_amount, defaults={"method": "cash"})

        Notice.objects.get_or_create(
            title="Parent teacher meeting",
            defaults={
                "body": "PTM is scheduled this Friday for Grade 9 and 10.",
                "audience": "parents",
                "priority": "high",
                "publish_at": timezone.now(),
                "is_pinned": True,
            },
        )
        LibraryBook.objects.get_or_create(
            isbn="978-0-00-000001-1",
            defaults={"title": "Practical Mathematics", "author": "STEM Press", "category": "Mathematics", "total_copies": 12, "available_copies": 9},
        )
        TransportRoute.objects.get_or_create(
            route_name="Route A - Model Town",
            defaults={"vehicle_no": "BUS-101", "driver_name": "Imran Shah", "driver_phone": "+92 300 4444401", "monthly_fee": Decimal("2500.00"), "stops": "Model Town, Garden Town, Campus Gate"},
        )
        TimetableEntry.objects.get_or_create(
            class_room=class_a,
            subject=math,
            teacher=teacher,
            weekday=1,
            period_no=1,
            defaults={"starts_at": "08:00", "ends_at": "08:45", "room_number": class_a.room_number},
        )
        Message.objects.get_or_create(
            subject="Fee reminder",
            defaults={"sender_name": "Accounts Office", "recipient_name": students[2].parent_name, "channel": "parent", "body": "Monthly fee invoice is due soon."},
        )
        Notification.objects.get_or_create(
            title="Attendance review",
            defaults={"body": "Review students below the attendance threshold.", "target_role": "admin", "action_url": "/attendance"},
        )
        self.stdout.write(self.style.SUCCESS("Demo data ready. Admin login: admin / admin12345"))
