"""
Views for College Dashboard and Student Management.
"""
import csv
import io
from django.http import HttpResponse
from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import MultiPartParser, FormParser

from college_api.permissions import IsCollege
from college_api.serializers import (
    CollegeStudentListSerializer,
    CollegeStudentCreateSerializer,
    CollegeStudentUpdateSerializer
)
from core.models import Student
from core.validators import validate_student_record_payload
from core.mock_apaar import apaar_service
from core.audit import record_audit

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class CollegeDashboardView(APIView):
    permission_classes = [IsCollege]

    def get(self, request):
        college = request.user.college_profile
        students_qs = Student.objects.filter(college=college)

        total = students_qs.count()
        verified = students_qs.filter(status='VERIFIED').count()
        pending = students_qs.filter(status='PENDING').count()
        rejected = students_qs.filter(status='REJECTED').count()

        return Response({
            "college": {
                "id": college.id,
                "name": college.name,
                "aicte_code": college.aicte_code,
                "state": college.state,
                "city": college.city,
            },
            "metrics": {
                "total": total,
                "verified": verified,
                "pending": pending,
                "rejected": rejected
            }
        }, status=status.HTTP_200_OK)


class CollegeStudentListView(APIView):
    permission_classes = [IsCollege]

    def get(self, request):
        college = request.user.college_profile
        qs = Student.objects.filter(college=college)

        # Status filter
        status_filter = request.query_params.get('status')
        if status_filter and status_filter.upper() in ['VERIFIED', 'PENDING', 'REJECTED']:
            qs = qs.filter(status=status_filter.upper())

        # Search filter
        search_query = request.query_params.get('search', '').strip()
        if search_query:
            qs = qs.filter(
                Q(full_name__icontains=search_query) |
                Q(apaar_id__icontains=search_query.replace(' ', '')) |
                Q(course__icontains=search_query)
            )

        paginator = StandardResultsSetPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = CollegeStudentListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

    def post(self, request):
        college = request.user.college_profile
        serializer = CollegeStudentCreateSerializer(
            data=request.data,
            context={'college': college, 'request': request}
        )
        if serializer.is_valid():
            student = serializer.save()
            return Response(
                CollegeStudentListSerializer(student).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CollegeStudentDetailView(APIView):
    permission_classes = [IsCollege]

    def _get_student(self, college, student_id):
        try:
            return Student.objects.get(id=student_id, college=college)
        except Student.DoesNotExist:
            return None

    def get(self, request, id):
        college = request.user.college_profile
        student = self._get_student(college, id)
        if not student:
            return Response(
                {"detail": "Student record not found in your institution."},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response(CollegeStudentListSerializer(student).data, status=status.HTTP_200_OK)

    def put(self, request, id):
        college = request.user.college_profile
        student = self._get_student(college, id)
        if not student:
            return Response(
                {"detail": "Student record not found in your institution."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = CollegeStudentUpdateSerializer(
            student,
            data=request.data,
            context={'college': college, 'request': request}
        )
        if serializer.is_valid():
            updated_student = serializer.save()
            return Response(
                CollegeStudentListSerializer(updated_student).data,
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CollegeStudentResubmitView(APIView):
    permission_classes = [IsCollege]

    def post(self, request, id):
        college = request.user.college_profile
        try:
            student = Student.objects.get(id=id, college=college)
        except Student.DoesNotExist:
            return Response(
                {"detail": "Student record not found in your institution."},
                status=status.HTTP_404_NOT_FOUND
            )

        verification = apaar_service.verify(
            apaar_id=student.apaar_id,
            name=student.full_name,
            dob=student.dob
        )

        now = timezone.now()
        student.resubmission_count += 1
        if verification.get('status') == 'PENDING':
            student.status = 'PENDING'
            student.rejection_reason = verification.get('reason', 'Verification pending gateway check')
            student.verified_at = None
        elif verification['valid']:
            student.status = 'VERIFIED'
            student.verified_at = now
            student.rejection_reason = ''
            if not student.certificate_no:
                student.certificate_no = student.generate_certificate_no()
        else:
            student.status = 'REJECTED'
            student.rejection_reason = verification['reason']
            student.verified_at = None
            student.record_rejection(verification['reason'])

        student.save()

        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='STUDENT_RESUBMITTED',
            target=f"Student {student.full_name} ({student.apaar_id})",
            request=request
        )
        record_audit(
            actor="System (Mock APAAR)",
            role='SYSTEM',
            action='VERIFICATION_SUCCESS' if verification['valid'] else 'VERIFICATION_FAILED',
            target=f"Student {student.apaar_id}: {student.status} ({student.rejection_reason or 'OK'})",
            request=request
        )

        return Response({
            "message": f"Verification completed. Record status: {student.status}",
            "student": CollegeStudentListSerializer(student).data
        }, status=status.HTTP_200_OK)


class CollegeStudentVerifyNowView(APIView):
    permission_classes = [IsCollege]

    def post(self, request, id):
        college = request.user.college_profile
        try:
            student = Student.objects.get(id=id, college=college)
        except Student.DoesNotExist:
            return Response(
                {"detail": "Student record not found in your institution."},
                status=status.HTTP_404_NOT_FOUND
            )

        verification = apaar_service.verify(
            apaar_id=student.apaar_id,
            name=student.full_name,
            dob=student.dob,
            force_live=True
        )

        now = timezone.now()
        student.resubmission_count += 1
        if verification.get('status') == 'PENDING':
            student.status = 'PENDING'
            student.rejection_reason = verification.get('reason', 'Verification pending gateway check')
            student.verified_at = None
        elif verification['valid']:
            student.status = 'VERIFIED'
            student.verified_at = now
            student.rejection_reason = ''
            if not student.certificate_no:
                student.certificate_no = student.generate_certificate_no()
        else:
            student.status = 'REJECTED'
            student.rejection_reason = verification['reason']
            student.verified_at = None
            student.record_rejection(verification['reason'])

        student.save()

        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='STUDENT_VERIFY_NOW',
            target=f"Manual Verify-Now: Student {student.full_name} ({student.apaar_id})",
            request=request
        )

        return Response({
            "message": f"Verification completed. Record status: {student.status}",
            "student": CollegeStudentListSerializer(student).data
        }, status=status.HTTP_200_OK)


class CollegeStudentVerifyPendingView(APIView):
    permission_classes = [IsCollege]

    def post(self, request):
        college = request.user.college_profile
        pending_students = Student.objects.filter(college=college, status='PENDING')
        total_pending = pending_students.count()

        verified_count = 0
        rejected_count = 0
        still_pending = 0

        for student in pending_students:
            res = apaar_service.verify(
                apaar_id=student.apaar_id,
                name=student.full_name,
                dob=student.dob,
                force_live=True
            )
            student.resubmission_count += 1
            if res.get('status') == 'PENDING':
                still_pending += 1
            elif res['valid']:
                student.status = 'VERIFIED'
                student.verified_at = timezone.now()
                student.rejection_reason = ''
                if not student.certificate_no:
                    student.certificate_no = student.generate_certificate_no()
                student.save()
                verified_count += 1
            else:
                student.status = 'REJECTED'
                student.rejection_reason = res['reason']
                student.record_rejection(res['reason'])
                student.save()
                rejected_count += 1

        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='BATCH_VERIFY_PENDING',
            target=f"Rechecked {total_pending} pending records: {verified_count} verified, {rejected_count} rejected",
            request=request
        )

        return Response({
            "message": f"Processed {total_pending} pending records: {verified_count} verified, {rejected_count} rejected.",
            "total_processed": total_pending,
            "verified": verified_count,
            "rejected": rejected_count,
            "pending": still_pending
        }, status=status.HTTP_200_OK)


class CollegeBulkUploadView(APIView):
    permission_classes = [IsCollege]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        college = request.user.college_profile
        upload_file = request.FILES.get('file')

        if not upload_file:
            return Response(
                {"detail": "No file uploaded. Please attach a CSV file with student records."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not upload_file.name.lower().endswith('.csv'):
            return Response(
                {"detail": "Invalid file format. Only .csv files are supported."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            file_data = upload_file.read().decode('utf-8-sig')
            reader = csv.DictReader(io.StringIO(file_data))
        except Exception as e:
            return Response(
                {"detail": f"Could not read CSV file: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Normalize header keys
        if not reader.fieldnames:
            return Response(
                {"detail": "The uploaded CSV file is empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        header_map = {col.strip().lower(): col for col in reader.fieldnames}
        req_cols = ['apaar_id', 'full_name', 'dob', 'course', 'year', 'email', 'phone']
        missing = [c for c in req_cols if c not in header_map]
        if missing:
            return Response({
                "detail": f"CSV missing required columns: {', '.join(missing)}",
                "required_columns": req_cols
            }, status=status.HTTP_400_BAD_REQUEST)

        created_count = 0
        verified_count = 0
        pending_count = 0
        rejected_count = 0
        errors = []

        from django.core.exceptions import ValidationError as DjangoValidationError

        row_index = 1
        for row in reader:
            row_index += 1
            raw_payload = {
                'apaar_id': row.get(header_map['apaar_id'], '').strip(),
                'full_name': row.get(header_map['full_name'], '').strip(),
                'dob': row.get(header_map['dob'], '').strip(),
                'course': row.get(header_map['course'], '').strip(),
                'year': row.get(header_map['year'], '').strip(),
                'email': row.get(header_map['email'], '').strip(),
                'phone': row.get(header_map['phone'], '').strip(),
            }

            if not any(raw_payload.values()):
                continue

            try:
                cleaned = validate_student_record_payload(raw_payload)
            except DjangoValidationError as err:
                err_msg = err.messages[0] if hasattr(err, 'messages') else str(err)
                errors.append({
                    "row": row_index,
                    "apaar_id": raw_payload.get('apaar_id', 'N/A'),
                    "error": err_msg
                })
                continue

            # Run verification
            verification = apaar_service.verify(
                apaar_id=cleaned['apaar_id'],
                name=cleaned['full_name'],
                dob=cleaned['dob']
            )

            now = timezone.now()
            if verification.get('status') == 'PENDING':
                status_val = 'PENDING'
                rejection_reason = verification.get('reason', 'Verification pending gateway check')
                verified_at = None
                pending_count += 1
            elif verification['valid']:
                status_val = 'VERIFIED'
                rejection_reason = ''
                verified_at = now
                verified_count += 1
            else:
                status_val = 'REJECTED'
                rejection_reason = verification['reason']
                verified_at = None
                rejected_count += 1

            student = Student.objects.create(
                college=college,
                apaar_id=cleaned['apaar_id'],
                full_name=cleaned['full_name'],
                dob=cleaned['dob'],
                course=cleaned['course'],
                year=cleaned['year'],
                email=cleaned['email'],
                phone=cleaned['phone'],
                status=status_val,
                rejection_reason=rejection_reason,
                verified_at=verified_at
            )
            created_count += 1

            if status_val == 'VERIFIED':
                student.certificate_no = student.generate_certificate_no()
                student.save(update_fields=['certificate_no'])
            elif status_val == 'REJECTED':
                student.record_rejection(rejection_reason)
                student.save(update_fields=['rejection_history'])

        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='BULK_CSV_UPLOAD',
            target=f"CSV bulk processed: {created_count} students added ({verified_count} verified, {pending_count} pending, {rejected_count} rejected, {len(errors)} errors)",
            request=request
        )

        return Response({
            "message": f"Bulk import finished. {created_count} records processed, {len(errors)} errors encountered.",
            "total_processed": created_count + len(errors),
            "created": created_count,
            "verified": verified_count,
            "pending": pending_count,
            "rejected": rejected_count,
            "errors": errors
        }, status=status.HTTP_200_OK)


class CollegeSampleCsvView(APIView):
    permission_classes = [IsCollege]

    def get(self, request):
        sample_rows = [
            ["apaar_id", "full_name", "dob", "course", "year", "email", "phone"],
            ["100010001001", "Aarav Sharma", "2003-05-14", "B.Tech Computer Science", "3rd Year", "aarav.sharma@example.edu.in", "9876543210"],
            ["100010001002", "Priya Patel", "2002-11-20", "B.Tech Information Technology", "4th Year", "priya.patel@example.edu.in", "9876543211"],
            ["100030001001", "Kunal Singhania", "2004-03-12", "B.Tech Mechanical Engineering", "2nd Year", "kunal.singhania@example.edu.in", "9876543212"]
        ]
        output = io.StringIO()
        writer = csv.writer(output)
        for r in sample_rows:
            writer.writerow(r)
        
        response = HttpResponse(output.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="apaar_student_upload_template.csv"'
        return response


class CollegeExportCsvView(APIView):
    permission_classes = [IsCollege]

    def get(self, request):
        college = request.user.college_profile
        qs = Student.objects.filter(college=college)

        status_filter = request.query_params.get('status')
        if status_filter and status_filter.upper() in ['VERIFIED', 'PENDING', 'REJECTED']:
            qs = qs.filter(status=status_filter.upper())

        search_query = request.query_params.get('search', '').strip()
        if search_query:
            qs = qs.filter(
                Q(full_name__icontains=search_query) |
                Q(apaar_id__icontains=search_query.replace(' ', '')) |
                Q(course__icontains=search_query)
            )

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "APAAR ID",
            "Student Full Name",
            "Date of Birth",
            "Course",
            "Year",
            "Email",
            "Phone",
            "Status",
            "Rejection Reason",
            "Certificate Number",
            "Resubmissions",
            "Created Date",
            "Verified Date"
        ])

        for s in qs:
            formatted_apaar = f"{s.apaar_id[:4]} {s.apaar_id[4:8]} {s.apaar_id[8:]}" if len(s.apaar_id) == 12 else s.apaar_id
            writer.writerow([
                formatted_apaar,
                s.full_name,
                str(s.dob),
                s.course,
                s.year,
                s.email,
                s.phone,
                s.status,
                s.rejection_reason or '',
                s.certificate_no or '',
                s.resubmission_count,
                s.created_at.strftime('%Y-%m-%d %H:%M') if s.created_at else '',
                s.verified_at.strftime('%Y-%m-%d %H:%M') if s.verified_at else ''
            ])

        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='EXPORT_STUDENTS_CSV',
            target=f"Exported {qs.count()} student records to CSV",
            request=request
        )

        filename = f"{college.aicte_code}_students_export.csv"
        response = HttpResponse(output.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response


