from io import BytesIO

from django.http import FileResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from academics.models import ClassRoom, Student
from users.permissions import permission_for
from users.audit import AuditMixin

from .models import FeeInvoice, Payment
from .serializers import FeeInvoiceSerializer, PaymentSerializer


class FeeInvoiceViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "finance"
    queryset = FeeInvoice.objects.select_related("student").prefetch_related("payments").order_by("id")
    serializer_class = FeeInvoiceSerializer
    permission_classes = [permission_for("finance")]
    search_fields = ("invoice_no", "student__full_name", "month", "status")
    ordering_fields = ("id", "due_date", "status", "created_at")

    @action(detail=True, methods=["get"])
    def receipt(self, request, pk=None):
        invoice = self.get_object()
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        pdf.setFont("Helvetica-Bold", 18)
        pdf.drawString(72, 735, "Apex School OS - Fee Receipt")
        pdf.setFont("Helvetica", 11)
        lines = [
            f"Invoice: {invoice.invoice_no}",
            f"Student: {invoice.student.full_name}",
            f"Month: {invoice.month}",
            f"Tuition Fee: {invoice.tuition_fee}",
            f"Transport Fee: {invoice.transport_fee}",
            f"Discount: {invoice.discount}",
            f"Fine: {invoice.fine}",
            f"Total Amount: {invoice.total_amount}",
            f"Status: {invoice.status}",
            f"Due Date: {invoice.due_date}",
        ]
        y = 695
        for line in lines:
            pdf.drawString(72, y, line)
            y -= 24
        pdf.showPage()
        pdf.save()
        buffer.seek(0)
        return FileResponse(buffer, as_attachment=True, filename=f"{invoice.invoice_no}-receipt.pdf")

    @action(detail=False, methods=["post"])
    def generate_monthly(self, request):
        class_room = ClassRoom.objects.get(pk=request.data["class_room"])
        month = request.data["month"]
        tuition_fee = request.data.get("tuition_fee", 0)
        due_date = request.data["due_date"]
        created = 0
        for student in Student.objects.filter(class_room=class_room, is_active=True):
            _, was_created = FeeInvoice.objects.get_or_create(
                invoice_no=f"FEE-{month.replace(' ', '-').upper()}-{student.admission_no}",
                defaults={
                    "student": student,
                    "month": month,
                    "tuition_fee": tuition_fee,
                    "due_date": due_date,
                    "status": "due",
                },
            )
            created += int(was_created)
        return Response({"created": created, "class_room": str(class_room)})


class PaymentViewSet(AuditMixin, viewsets.ModelViewSet):
    audit_resource = "payments"
    queryset = Payment.objects.select_related("invoice", "invoice__student").order_by("id")
    serializer_class = PaymentSerializer
    permission_classes = [permission_for("payments")]
    search_fields = ("invoice__invoice_no", "method", "reference")
    ordering_fields = ("id", "amount", "paid_at")

# Create your views here.
