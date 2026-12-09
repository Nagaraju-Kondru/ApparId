"""
Serializers for AICTE Admin API.
"""
from rest_framework import serializers
from core.models import College, Student, AuditLog

class AdminCollegeListSerializer(serializers.ModelSerializer):
    total_students = serializers.SerializerMethodField()
    verified_students = serializers.SerializerMethodField()

    class Meta:
        model = College
        fields = [
            'id',
            'name',
            'aicte_code',
            'state',
            'city',
            'email',
            'phone',
            'approval_status',
            'rejection_reason',
            'created_at',
            'total_students',
            'verified_students'
        ]

    def get_total_students(self, obj):
        return obj.students.count()

    def get_verified_students(self, obj):
        return obj.students.filter(status='VERIFIED').count()


class AdminCollegeApprovalSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=['approve', 'reject'])
    rejection_reason = serializers.CharField(required=False, allow_blank=True)


class AdminStudentListSerializer(serializers.ModelSerializer):
    college_name = serializers.CharField(source='college.name', read_only=True)
    college_state = serializers.CharField(source='college.state', read_only=True)
    aicte_code = serializers.CharField(source='college.aicte_code', read_only=True)
    formatted_apaar = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    dob = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            'id',
            'apaar_id',
            'formatted_apaar',
            'full_name',
            'dob',
            'course',
            'year',
            'email',
            'phone',
            'college_id',
            'college_name',
            'college_state',
            'aicte_code',
            'status',
            'rejection_reason',
            'certificate_no',
            'resubmission_count',
            'created_at',
            'verified_at'
        ]

    def get_formatted_apaar(self, obj):
        val = str(obj.apaar_id)
        if len(val) == 12:
            return f"{val[:4]} {val[4:8]} {val[8:]}"
        return val

    def get_email(self, obj):
        e = obj.email or ''
        if '@' in e:
            user_part, domain = e.split('@', 1)
            if len(user_part) <= 2:
                masked_user = user_part[0] + '***'
            else:
                masked_user = user_part[0] + '***' + user_part[-1]
            return f"{masked_user}@{domain}"
        return '••••••••'

    def get_phone(self, obj):
        p = obj.phone or ''
        if len(p) >= 4:
            return f"{'*' * (len(p) - 4)}{p[-4:]}"
        return '••••••••'

    def get_dob(self, obj):
        d = str(obj.dob) if obj.dob else ''
        if len(d) >= 2:
            return f"****-**-{d[-2:]}"
        return '****-**-**'


class AdminStudentDetailSerializer(serializers.ModelSerializer):
    college_name = serializers.CharField(source='college.name', read_only=True)
    college_state = serializers.CharField(source='college.state', read_only=True)
    college_city = serializers.CharField(source='college.city', read_only=True)
    aicte_code = serializers.CharField(source='college.aicte_code', read_only=True)
    formatted_apaar = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            'id',
            'apaar_id',
            'formatted_apaar',
            'full_name',
            'dob',
            'course',
            'year',
            'email',
            'phone',
            'college_id',
            'college_name',
            'college_state',
            'college_city',
            'aicte_code',
            'status',
            'rejection_reason',
            'certificate_no',
            'resubmission_count',
            'rejection_history',
            'created_at',
            'verified_at'
        ]

    def get_formatted_apaar(self, obj):
        val = str(obj.apaar_id)
        if len(val) == 12:
            return f"{val[:4]} {val[4:8]} {val[8:]}"
        return val


class AdminCollegeDetailSerializer(serializers.ModelSerializer):
    students = AdminStudentListSerializer(many=True, read_only=True)
    status_breakdown = serializers.SerializerMethodField()

    class Meta:
        model = College
        fields = [
            'id',
            'name',
            'aicte_code',
            'state',
            'city',
            'email',
            'phone',
            'approval_status',
            'rejection_reason',
            'reapplication_notes',
            'created_at',
            'status_breakdown',
            'students'
        ]

    def get_status_breakdown(self, obj):
        s = obj.students.all()
        return {
            'total': s.count(),
            'verified': s.filter(status='VERIFIED').count(),
            'pending': s.filter(status='PENDING').count(),
            'rejected': s.filter(status='REJECTED').count()
        }


class AdminAuditLogSerializer(serializers.ModelSerializer):
    formatted_timestamp = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = [
            'id',
            'actor',
            'role',
            'action',
            'target',
            'ip',
            'timestamp',
            'formatted_timestamp'
        ]

    def get_formatted_timestamp(self, obj):
        return obj.timestamp.strftime("%d %b %Y, %I:%M %p")

