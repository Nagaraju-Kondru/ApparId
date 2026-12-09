"""
Views for AICTE Administrator Dashboard, Analytics, Approvals, and Reports.
"""
import csv
from django.http import HttpResponse
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

from admin_api.permissions import IsAicteAdmin
from admin_api.serializers import (
    AdminCollegeListSerializer,
    AdminCollegeDetailSerializer,
    AdminStudentListSerializer,
    AdminStudentDetailSerializer,
    AdminAuditLogSerializer
)
from core.models import College, Student, AuditLog
from core.mock_apaar import apaar_service
from core.audit import record_audit

class StandardResultsPagination(PageNumberPagination):
    page_size = 15
    page_size_query_param = 'page_size'
    max_page_size = 100


class AdminDashboardView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        colleges_count = College.objects.count()
        colleges_approved = College.objects.filter(approval_status='APPROVED').count()
        colleges_pending = College.objects.filter(approval_status='PENDING_APPROVAL').count()
        colleges_rejected = College.objects.filter(approval_status='REJECTED').count()

        students_qs = Student.objects.all()
        total_students = students_qs.count()
        verified_students = students_qs.filter(status='VERIFIED').count()
        pending_students = students_qs.filter(status='PENDING').count()
        rejected_students = students_qs.filter(status='REJECTED').count()

        return Response({
            "metrics": {
                "colleges": colleges_count,
                "colleges_approved": colleges_approved,
                "colleges_pending": colleges_pending,
                "colleges_rejected": colleges_rejected,
                "students": total_students,
                "verified": verified_students,
                "pending": pending_students,
                "rejected": rejected_students,
            }
        }, status=status.HTTP_200_OK)


class AdminChartStudentsByStateView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = Student.objects.all()
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        data = (
            qs
            .values('college__state')
            .annotate(
                total=Count('id'),
                verified=Count('id', filter=Q(status='VERIFIED')),
                pending=Count('id', filter=Q(status='PENDING')),
                rejected=Count('id', filter=Q(status='REJECTED'))
            )
            .order_by('-total')
        )
        formatted = [
            {
                "state": item['college__state'] or 'Unassigned',
                "total": item['total'],
                "verified": item['verified'],
                "pending": item['pending'],
                "rejected": item['rejected']
            }
            for item in data
        ]
        return Response(formatted, status=status.HTTP_200_OK)


class AdminChartVerificationStatusView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = Student.objects.all()
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        verified = qs.filter(status='VERIFIED').count()
        pending = qs.filter(status='PENDING').count()
        rejected = qs.filter(status='REJECTED').count()

        return Response([
            {"name": "Verified", "value": verified, "color": "#166534"},
            {"name": "Pending", "value": pending, "color": "#D97706"},
            {"name": "Rejected", "value": rejected, "color": "#DC2626"}
        ], status=status.HTTP_200_OK)


class AdminCollegeListView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = College.objects.all().order_by('-created_at')

        status_param = request.query_params.get('approval_status')
        if status_param and status_param.upper() in ['PENDING_APPROVAL', 'APPROVED', 'REJECTED']:
            qs = qs.filter(approval_status=status_param.upper())

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(aicte_code__icontains=search) |
                Q(city__icontains=search) |
                Q(state__icontains=search) |
                Q(email__icontains=search)
            )

        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = AdminCollegeListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class AdminCollegeApproveView(APIView):
    permission_classes = [IsAicteAdmin]

    def post(self, request, id):
        try:
            college = College.objects.get(id=id)
        except College.DoesNotExist:
            return Response({"detail": "College not found."}, status=status.HTTP_404_NOT_FOUND)

        college.approval_status = 'APPROVED'
        college.rejection_reason = ''
        college.save()

        # Audit log
        record_audit(
            actor=request.user.email,
            role='ADMIN',
            action='COLLEGE_APPROVED',
            target=f"College: {college.name} ({college.aicte_code})",
            request=request
        )

        return Response({
            "message": f"College '{college.name}' has been successfully approved.",
            "college": AdminCollegeListSerializer(college).data
        }, status=status.HTTP_200_OK)


class AdminCollegeRejectView(APIView):
    permission_classes = [IsAicteAdmin]

    def post(self, request, id):
        try:
            college = College.objects.get(id=id)
        except College.DoesNotExist:
            return Response({"detail": "College not found."}, status=status.HTTP_404_NOT_FOUND)

        reason = request.data.get('reason', '').strip() or "Application did not meet AICTE institutional criteria."
        college.approval_status = 'REJECTED'
        college.rejection_reason = reason
        college.save()

        # Audit log
        record_audit(
            actor=request.user.email,
            role='ADMIN',
            action='COLLEGE_REJECTED',
            target=f"College: {college.name} (Reason: {reason})",
            request=request
        )

        return Response({
            "message": f"College '{college.name}' has been rejected.",
            "college": AdminCollegeListSerializer(college).data
        }, status=status.HTTP_200_OK)


class AdminCollegeDetailView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request, id):
        try:
            college = College.objects.prefetch_related('students').get(id=id)
        except College.DoesNotExist:
            return Response({"detail": "College not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = AdminCollegeDetailSerializer(college)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AdminStudentListView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = Student.objects.select_related('college').all().order_by('-created_at')

        # Filter by status
        status_param = request.query_params.get('status')
        if status_param and status_param.upper() in ['VERIFIED', 'PENDING', 'REJECTED']:
            qs = qs.filter(status=status_param.upper())

        # Filter by state
        state_param = request.query_params.get('state')
        if state_param:
            qs = qs.filter(college__state__iexact=state_param.strip())

        # Filter by college
        college_param = request.query_params.get('college_id')
        if college_param and college_param.isdigit():
            qs = qs.filter(college_id=int(college_param))

        # Filter by dates
        start_date = request.query_params.get('start_date')
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        end_date = request.query_params.get('end_date')
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        # Search
        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(full_name__icontains=search) |
                Q(apaar_id__icontains=search.replace(' ', '')) |
                Q(college__name__icontains=search) |
                Q(course__icontains=search)
            )

        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = AdminStudentListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)


class AdminStudentDetailView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request, id):
        try:
            student = Student.objects.select_related('college').get(id=id)
        except Student.DoesNotExist:
            return Response({"detail": "Student record not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = AdminStudentDetailSerializer(student)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AdminStudentVerifyNowView(APIView):
    permission_classes = [IsAicteAdmin]

    def post(self, request, id):
        try:
            student = Student.objects.select_related('college').get(id=id)
        except Student.DoesNotExist:
            return Response({"detail": "Student record not found."}, status=status.HTTP_404_NOT_FOUND)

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
            actor=request.user.email,
            role='ADMIN',
            action='ADMIN_VERIFY_NOW',
            target=f"Admin Live Verify: Student {student.full_name} ({student.apaar_id})",
            request=request
        )

        return Response({
            "message": f"Verification completed. Record status: {student.status}",
            "student": AdminStudentDetailSerializer(student).data
        }, status=status.HTTP_200_OK)


class AdminReportExportView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = Student.objects.select_related('college').all().order_by('-created_at')

        state_param = request.query_params.get('state')
        if state_param:
            qs = qs.filter(college__state__iexact=state_param.strip())

        college_param = request.query_params.get('college_id')
        if college_param and college_param.isdigit():
            qs = qs.filter(college_id=int(college_param))

        status_param = request.query_params.get('status')
        if status_param and status_param.upper() in ['VERIFIED', 'PENDING', 'REJECTED']:
            qs = qs.filter(status=status_param.upper())

        start_date = request.query_params.get('start_date')
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        end_date = request.query_params.get('end_date')
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)

        # Audit log export
        record_audit(
            actor=request.user.email,
            role='ADMIN',
            action='REPORT_EXPORTED',
            target=f"CSV Export (Records: {qs.count()}, Filters: state={state_param}, status={status_param}, dates={start_date} to {end_date})",
            request=request
        )

        # Generate CSV response
        response = HttpResponse(content_type='text/csv')
        filename = f"APAAR_Verify_Report_{timezone.now().strftime('%Y%m%d_%H%M%S')}.csv"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'

        writer = csv.writer(response)
        writer.writerow([
            'Record ID',
            'APAAR ID',
            'Full Name',
            'Date of Birth',
            'Course',
            'Year',
            'Email',
            'Phone',
            'Institution Name',
            'AICTE Code',
            'State',
            'City',
            'Verification Status',
            'Rejection Reason',
            'Certificate Number',
            'Resubmission Count',
            'Enrolled At',
            'Verified At'
        ])

        for s in qs:
            raw_id = s.apaar_id
            fmt_id = f"{raw_id[:4]} {raw_id[4:8]} {raw_id[8:]}" if len(raw_id) == 12 else raw_id
            writer.writerow([
                s.id,
                fmt_id,
                s.full_name,
                str(s.dob),
                s.course,
                s.year,
                s.email,
                s.phone,
                s.college.name,
                s.college.aicte_code,
                s.college.state,
                s.college.city,
                s.status,
                s.rejection_reason or 'N/A',
                s.certificate_no or 'N/A',
                s.resubmission_count,
                s.created_at.strftime('%Y-%m-%d %H:%M:%S') if s.created_at else '',
                s.verified_at.strftime('%Y-%m-%d %H:%M:%S') if s.verified_at else 'Unverified'
            ])

        return response


class AdminAuditLogListView(APIView):
    permission_classes = [IsAicteAdmin]

    def get(self, request):
        qs = AuditLog.objects.all().order_by('-timestamp')

        role_param = request.query_params.get('role')
        if role_param:
            qs = qs.filter(role__iexact=role_param.strip())

        action_param = request.query_params.get('action')
        if action_param:
            qs = qs.filter(action__icontains=action_param.strip())

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(actor__icontains=search) |
                Q(target__icontains=search) |
                Q(action__icontains=search)
            )

        paginator = StandardResultsPagination()
        page = paginator.paginate_queryset(qs, request)
        serializer = AdminAuditLogSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)

