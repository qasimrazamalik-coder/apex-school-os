from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class ClassRoom(TimeStampedModel):
    name = models.CharField(max_length=80)
    section = models.CharField(max_length=20)
    room_number = models.CharField(max_length=20, blank=True)
    capacity = models.PositiveIntegerField(default=40)

    class Meta:
        unique_together = ("name", "section")
        ordering = ["name", "section"]

    def __str__(self):
        return f"{self.name}-{self.section}"


class Subject(TimeStampedModel):
    name = models.CharField(max_length=120)
    code = models.CharField(max_length=20, unique=True)
    class_room = models.ForeignKey(ClassRoom, related_name="subjects", on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.code} - {self.name}"


class Teacher(TimeStampedModel):
    employee_id = models.CharField(max_length=30, unique=True)
    full_name = models.CharField(max_length=140)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=32)
    specialization = models.CharField(max_length=120)
    joining_date = models.DateField()
    subjects = models.ManyToManyField(Subject, blank=True, related_name="teachers")
    salary = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return self.full_name


class Student(TimeStampedModel):
    admission_no = models.CharField(max_length=30, unique=True)
    full_name = models.CharField(max_length=140)
    gender = models.CharField(max_length=20, choices=(("male", "Male"), ("female", "Female"), ("other", "Other")))
    date_of_birth = models.DateField()
    class_room = models.ForeignKey(ClassRoom, related_name="students", on_delete=models.PROTECT)
    roll_number = models.CharField(max_length=20)
    parent_name = models.CharField(max_length=140)
    parent_phone = models.CharField(max_length=32)
    address = models.TextField(blank=True)
    health_notes = models.TextField(blank=True)
    photo = models.ImageField(upload_to="students/", blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["class_room__name", "roll_number", "full_name"]
        indexes = [
            models.Index(fields=["admission_no"]),
            models.Index(fields=["full_name"]),
            models.Index(fields=["class_room", "is_active"]),
        ]

    def __str__(self):
        return f"{self.admission_no} - {self.full_name}"


class AttendanceRecord(TimeStampedModel):
    class Status(models.TextChoices):
        PRESENT = "present", "Present"
        ABSENT = "absent", "Absent"
        LATE = "late", "Late"
        LEAVE = "leave", "Leave"

    student = models.ForeignKey(Student, related_name="attendance", on_delete=models.CASCADE)
    date = models.DateField()
    status = models.CharField(max_length=16, choices=Status.choices)
    remarks = models.CharField(max_length=180, blank=True)

    class Meta:
        unique_together = ("student", "date")
        ordering = ["-date"]
        indexes = [
            models.Index(fields=["date", "status"]),
            models.Index(fields=["student", "date"]),
        ]


class Exam(TimeStampedModel):
    title = models.CharField(max_length=120)
    class_room = models.ForeignKey(ClassRoom, related_name="exams", on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, related_name="exams", on_delete=models.CASCADE)
    exam_date = models.DateField()
    total_marks = models.PositiveIntegerField(default=100)

    def __str__(self):
        return self.title


class Result(TimeStampedModel):
    exam = models.ForeignKey(Exam, related_name="results", on_delete=models.CASCADE)
    student = models.ForeignKey(Student, related_name="results", on_delete=models.CASCADE)
    marks_obtained = models.DecimalField(max_digits=6, decimal_places=2)
    teacher_note = models.CharField(max_length=220, blank=True)

    class Meta:
        unique_together = ("exam", "student")
        indexes = [models.Index(fields=["exam", "student"])]

    @property
    def percentage(self):
        return round((float(self.marks_obtained) / self.exam.total_marks) * 100, 2)


class Assignment(TimeStampedModel):
    title = models.CharField(max_length=160)
    class_room = models.ForeignKey(ClassRoom, related_name="assignments", on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, related_name="assignments", on_delete=models.CASCADE)
    teacher = models.ForeignKey(Teacher, related_name="assignments", on_delete=models.SET_NULL, null=True)
    due_date = models.DateField()
    description = models.TextField()
    attachment = models.FileField(upload_to="assignments/", blank=True, null=True)
    is_published = models.BooleanField(default=True)


class TimetableEntry(TimeStampedModel):
    class Weekday(models.IntegerChoices):
        MONDAY = 1, "Monday"
        TUESDAY = 2, "Tuesday"
        WEDNESDAY = 3, "Wednesday"
        THURSDAY = 4, "Thursday"
        FRIDAY = 5, "Friday"
        SATURDAY = 6, "Saturday"

    class_room = models.ForeignKey(ClassRoom, related_name="timetable_entries", on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, related_name="timetable_entries", on_delete=models.CASCADE)
    teacher = models.ForeignKey(Teacher, related_name="timetable_entries", on_delete=models.CASCADE)
    weekday = models.PositiveSmallIntegerField(choices=Weekday.choices)
    period_no = models.PositiveSmallIntegerField()
    starts_at = models.TimeField()
    ends_at = models.TimeField()
    room_number = models.CharField(max_length=20, blank=True)

    class Meta:
        ordering = ["weekday", "period_no"]
        constraints = [
            models.UniqueConstraint(fields=["class_room", "weekday", "period_no"], name="unique_class_period"),
            models.UniqueConstraint(fields=["teacher", "weekday", "period_no"], name="unique_teacher_period"),
        ]

    def __str__(self):
        return f"{self.class_room} P{self.period_no}"


class LibraryBook(TimeStampedModel):
    isbn = models.CharField(max_length=40, unique=True)
    title = models.CharField(max_length=180)
    author = models.CharField(max_length=140)
    category = models.CharField(max_length=80, blank=True)
    total_copies = models.PositiveIntegerField(default=1)
    available_copies = models.PositiveIntegerField(default=1)

    def __str__(self):
        return self.title


class BookIssue(TimeStampedModel):
    class Status(models.TextChoices):
        ISSUED = "issued", "Issued"
        RETURNED = "returned", "Returned"
        OVERDUE = "overdue", "Overdue"

    book = models.ForeignKey(LibraryBook, related_name="issues", on_delete=models.CASCADE)
    student = models.ForeignKey(Student, related_name="book_issues", on_delete=models.CASCADE)
    issue_date = models.DateField()
    due_date = models.DateField()
    return_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.ISSUED)


class TransportRoute(TimeStampedModel):
    route_name = models.CharField(max_length=120)
    vehicle_no = models.CharField(max_length=40)
    driver_name = models.CharField(max_length=120)
    driver_phone = models.CharField(max_length=32)
    monthly_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stops = models.TextField()

    def __str__(self):
        return self.route_name
