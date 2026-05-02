from django.db import models

from academics.models import Student


class FeeInvoice(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        DUE = "due", "Due"
        PAID = "paid", "Paid"
        OVERDUE = "overdue", "Overdue"

    invoice_no = models.CharField(max_length=40, unique=True)
    student = models.ForeignKey(Student, related_name="fee_invoices", on_delete=models.CASCADE)
    month = models.CharField(max_length=24)
    tuition_fee = models.DecimalField(max_digits=10, decimal_places=2)
    transport_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    fine = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    due_date = models.DateField()
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DUE)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def total_amount(self):
        return self.tuition_fee + self.transport_fee + self.fine - self.discount

    def __str__(self):
        return self.invoice_no

    class Meta:
        indexes = [
            models.Index(fields=["invoice_no"]),
            models.Index(fields=["status", "due_date"]),
            models.Index(fields=["student", "month"]),
        ]


class Payment(models.Model):
    invoice = models.ForeignKey(FeeInvoice, related_name="payments", on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    method = models.CharField(max_length=30, default="cash")
    reference = models.CharField(max_length=80, blank=True)
    paid_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.invoice.invoice_no} - {self.amount}"

    class Meta:
        indexes = [models.Index(fields=["paid_at"])]

# Create your models here.
