"""
Views for student dashboard and certificate generation.
"""
import io
from django.conf import settings
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing

from student_api.permissions import IsStudent
from student_api.serializers import StudentProfileSerializer
from core.audit import record_audit

class StudentProfileView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        student = request.user.student_profile
        serializer = StudentProfileSerializer(student)
        return Response(serializer.data, status=status.HTTP_200_OK)


class StudentTimelineView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        student = request.user.student_profile
        
        # Step 1: Submitted
        step1 = {
            "title": "Application Submitted",
            "description": f"Enrolled by {student.college.name}",
            "status": "completed",
            "timestamp": student.created_at.strftime("%d %b %Y, %I:%M %p") if student.created_at else None
        }

        # Step 2: Checked against National APAAR Registry
        if student.status == 'PENDING':
            step2 = {
                "title": "Registry Verification",
                "description": "Validation in progress against APAAR / DigiLocker Registry",
                "status": "in_progress",
                "timestamp": None
            }
        else:
            step2 = {
                "title": "Registry Checked",
                "description": "Queried against National Academic Registry (DigiLocker)",
                "status": "completed",
                "timestamp": (student.verified_at or student.created_at).strftime("%d %b %Y, %I:%M %p")
            }

        # Step 3: Verified or Rejected
        if student.status == 'VERIFIED':
            step3 = {
                "title": "Identity Verified",
                "description": "APAAR ID, identity details, and college enrollment successfully verified.",
                "status": "completed",
                "timestamp": student.verified_at.strftime("%d %b %Y, %I:%M %p") if student.verified_at else None
            }
        elif student.status == 'REJECTED':
            step3 = {
                "title": "Verification Rejected",
                "description": student.rejection_reason or "Discrepancy detected during verification.",
                "status": "rejected",
                "timestamp": (student.verified_at or student.created_at).strftime("%d %b %Y, %I:%M %p")
            }
        else:
            step3 = {
                "title": "Final Verification",
                "description": "Pending final approval and digital signature.",
                "status": "pending",
                "timestamp": None
            }

        return Response({
            "current_status": student.status,
            "rejection_reason": student.rejection_reason if student.status == 'REJECTED' else None,
            "steps": [step1, step2, step3]
        }, status=status.HTTP_200_OK)


class StudentCertificateView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        student = request.user.student_profile

        if student.status != 'VERIFIED':
            return Response({
                "detail": "Certificate can only be downloaded for VERIFIED student records.",
                "status": student.status
            }, status=status.HTTP_403_FORBIDDEN)

        # Audit log certificate download
        record_audit(
            actor=student.apaar_id,
            role='STUDENT',
            action='CERTIFICATE_DOWNLOADED',
            target=f"APAAR Certificate ({student.apaar_id})",
            request=request
        )

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )
        elements = []

        styles = getSampleStyleSheet()
        
        # Government styling palette
        c_navy = colors.HexColor('#1F3A5F')
        c_saffron = colors.HexColor('#E08A1E')
        c_dark = colors.HexColor('#222222')
        c_grey = colors.HexColor('#555555')

        header_sub = ParagraphStyle(
            'GovHeaderSub',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=11,
            leading=14,
            textColor=c_saffron,
            alignment=1
        )

        header_title = ParagraphStyle(
            'GovHeaderTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=16,
            leading=20,
            textColor=c_navy,
            alignment=1
        )

        cert_title = ParagraphStyle(
            'CertTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=18,
            leading=22,
            textColor=c_navy,
            alignment=1
        )

        cert_intro = ParagraphStyle(
            'CertIntro',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=16,
            textColor=c_dark,
            alignment=1
        )

        label_style = ParagraphStyle(
            'LabelStyle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=10,
            leading=14,
            textColor=c_grey
        )

        value_style = ParagraphStyle(
            'ValueStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=14,
            textColor=c_dark
        )

        # Header
        elements.append(Paragraph("GOVERNMENT OF INDIA &bull; MINISTRY OF EDUCATION", header_sub))
        elements.append(Paragraph("ALL INDIA COUNCIL FOR TECHNICAL EDUCATION (AICTE)", header_title))
        elements.append(Spacer(1, 15))
        elements.append(Paragraph("NATIONAL ACADEMIC DEPOSITORY &bull; APAAR VERIFICATION SYSTEM", header_sub))
        elements.append(Spacer(1, 10))
        elements.append(Paragraph("CERTIFICATE OF VERIFIED APAAR IDENTITY", cert_title))
        elements.append(Spacer(1, 15))

        elements.append(Paragraph(
            "This is to certify that the academic identity credentials for the student named below have been verified "
            "against the National APAAR Registry (Automated Permanent Academic Account Registry) in compliance with "
            "AICTE institutional guidelines.",
            cert_intro
        ))
        elements.append(Spacer(1, 20))

        # Format APAAR ID
        raw_apaar = student.apaar_id
        formatted_apaar = f"{raw_apaar[:4]} {raw_apaar[4:8]} {raw_apaar[8:]}" if len(raw_apaar) == 12 else raw_apaar

        if not student.certificate_no:
            student.certificate_no = student.generate_certificate_no()
            student.save(update_fields=['certificate_no'])

        table_data = [
            [Paragraph("Student Full Name", label_style), Paragraph(student.full_name, value_style)],
            [Paragraph("12-Digit APAAR ID", label_style), Paragraph(f"<b>{formatted_apaar}</b>", value_style)],
            [Paragraph("Certificate Number", label_style), Paragraph(f"<b>{student.certificate_no}</b>", value_style)],
            [Paragraph("Date of Birth", label_style), Paragraph(str(student.dob), value_style)],
            [Paragraph("Academic Course", label_style), Paragraph(student.course, value_style)],
            [Paragraph("Academic Year", label_style), Paragraph(student.year, value_style)],
            [Paragraph("Institution Name", label_style), Paragraph(student.college.name, value_style)],
            [Paragraph("AICTE Approval Code", label_style), Paragraph(student.college.aicte_code, value_style)],
            [Paragraph("Institutional State / City", label_style), Paragraph(f"{student.college.city}, {student.college.state}", value_style)],
            [Paragraph("Verification Status", label_style), Paragraph("<font color='#166534'><b>VERIFIED & AUTHENTICATED</b></font>", value_style)],
            [Paragraph("Verification Date", label_style), Paragraph(student.verified_at.strftime('%d %B %Y') if student.verified_at else timezone.now().strftime('%d %B %Y'), value_style)],
            [Paragraph("Certificate Reference", label_style), Paragraph(f"AICTE-APAAR-{raw_apaar}-VERIFIED", value_style)],
        ]

        table = Table(table_data, colWidths=[180, 320])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#FCFBF9')),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E0D9')),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ]))
        elements.append(table)
        elements.append(Spacer(1, 15))

        # QR Code and Verification Info Block
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        verify_url = f"{frontend_url.rstrip('/')}/verify/{student.certificate_no}"
        qr_widget = QrCodeWidget(verify_url)
        qr_bounds = qr_widget.getBounds()
        qr_w = qr_bounds[2] - qr_bounds[0]
        qr_h = qr_bounds[3] - qr_bounds[1]
        qr_drawing = Drawing(70, 70, transform=[70/qr_w, 0, 0, 70/qr_h, 0, 0])
        qr_drawing.add(qr_widget)

        qr_info_text = Paragraph(
            f"<b>Official Certificate Verification & Authenticity</b><br/>"
            f"<font size='8' color='#475569'>Certificate No: <b>{student.certificate_no}</b><br/>"
            f"Scan the QR code to confirm genuine accreditation and verify authenticity directly on the "
            f"National APAAR Verification Portal:<br/>"
            f"<font color='#1F3A5F'><u>{verify_url}</u></font></font>",
            ParagraphStyle('QrInfo', parent=styles['Normal'], fontSize=8.5, leading=12, textColor=c_dark)
        )
        qr_table = Table([[qr_drawing, qr_info_text]], colWidths=[80, 420])
        qr_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ]))
        elements.append(qr_table)
        elements.append(Spacer(1, 15))

        footer_text = Paragraph(
            "<i>This is a digitally generated official verification certificate issued under the authority of "
            "the All India Council for Technical Education (AICTE). "
            "It validates student enrollment against institutional records and DigiLocker/APAAR identity databases. "
            "Tampering with this document is punishable under the IT Act 2000.</i>",
            ParagraphStyle('Footer', parent=styles['Normal'], fontName='Helvetica-Oblique', fontSize=8, leading=11, textColor=c_grey, alignment=1)
        )
        elements.append(footer_text)

        doc.build(elements)
        buffer.seek(0)
        
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="APAAR_Certificate_{student.apaar_id}.pdf"'
        return response

