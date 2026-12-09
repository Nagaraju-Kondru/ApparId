"""
Serializers for College API.
"""
from rest_framework import serializers
from django.utils import timezone
from core.models import Student
from core.validators import validate_student_record_payload
from core.mock_apaar import apaar_service
from core.audit import record_audit

class CollegeStudentListSerializer(serializers.ModelSerializer):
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
            'status',
            'rejection_reason',
            'certificate_no',
            'resubmission_count',
            'rejection_history',
            'created_at',
            'verified_at'
        ]
        read_only_fields = fields

    def get_formatted_apaar(self, obj):
        val = str(obj.apaar_id)
        if len(val) == 12:
            return f"{val[:4]} {val[4:8]} {val[8:]}"
        return val


class CollegeStudentCreateSerializer(serializers.Serializer):
    apaar_id = serializers.CharField(max_length=20)
    full_name = serializers.CharField(max_length=255)
    dob = serializers.CharField(max_length=20)
    course = serializers.CharField(max_length=150)
    year = serializers.CharField(max_length=50)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)

    def validate(self, attrs):
        from django.core.exceptions import ValidationError as DjangoValidationError
        try:
            cleaned = validate_student_record_payload(attrs)
        except DjangoValidationError as e:
            if hasattr(e, 'message_dict'):
                raise serializers.ValidationError(e.message_dict)
            raise serializers.ValidationError({"detail": e.messages[0]})
        return cleaned

    def create(self, validated_data):
        college = self.context['college']
        request = self.context.get('request')

        # Run mock APAAR / DigiLocker verification
        verification = apaar_service.verify(
            apaar_id=validated_data['apaar_id'],
            name=validated_data['full_name'],
            dob=validated_data['dob']
        )

        now = timezone.now()
        if verification.get('status') == 'PENDING':
            status_val = 'PENDING'
            rejection_reason = verification.get('reason', 'Verification pending DigiLocker/APAAR gateway check')
            verified_at = None
        elif verification['valid']:
            status_val = 'VERIFIED'
            rejection_reason = ''
            verified_at = now
        else:
            status_val = 'REJECTED'
            rejection_reason = verification['reason']
            verified_at = None

        student = Student.objects.create(
            college=college,
            apaar_id=validated_data['apaar_id'],
            full_name=validated_data['full_name'],
            dob=validated_data['dob'],
            course=validated_data['course'],
            year=validated_data['year'],
            email=validated_data['email'],
            phone=validated_data['phone'],
            status=status_val,
            rejection_reason=rejection_reason,
            verified_at=verified_at
        )

        if status_val == 'VERIFIED':
            student.certificate_no = student.generate_certificate_no()
            student.save(update_fields=['certificate_no'])
        elif status_val == 'REJECTED':
            student.record_rejection(rejection_reason)
            student.save(update_fields=['rejection_history'])

        # Audit logs
        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='STUDENT_ADDED',
            target=f"Student {student.full_name} ({student.apaar_id})",
            request=request
        )
        record_audit(
            actor="System (Mock APAAR)",
            role='SYSTEM',
            action='VERIFICATION_SUCCESS' if verification['valid'] else 'VERIFICATION_FAILED',
            target=f"Student {student.apaar_id}: {status_val} ({rejection_reason or 'OK'})",
            request=request
        )

        return student


class CollegeStudentUpdateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255, required=False)
    dob = serializers.CharField(max_length=20, required=False)
    course = serializers.CharField(max_length=150, required=False)
    year = serializers.CharField(max_length=50, required=False)
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(max_length=20, required=False)

    def validate(self, attrs):
        student = self.instance
        merged = {
            'apaar_id': student.apaar_id,
            'full_name': attrs.get('full_name', student.full_name),
            'dob': attrs.get('dob', str(student.dob)),
            'course': attrs.get('course', student.course),
            'year': attrs.get('year', student.year),
            'email': attrs.get('email', student.email),
            'phone': attrs.get('phone', student.phone),
        }
        from django.core.exceptions import ValidationError as DjangoValidationError
        try:
            cleaned = validate_student_record_payload(merged, current_student_id=student.id)
        except DjangoValidationError as e:
            if hasattr(e, 'message_dict'):
                raise serializers.ValidationError(e.message_dict)
            raise serializers.ValidationError({"detail": e.messages[0]})
        return cleaned

    def update(self, instance, validated_data):
        college = self.context['college']
        request = self.context.get('request')

        # Update fields
        instance.full_name = validated_data.get('full_name', instance.full_name)
        instance.dob = validated_data.get('dob', instance.dob)
        instance.course = validated_data.get('course', instance.course)
        instance.year = validated_data.get('year', instance.year)
        instance.email = validated_data.get('email', instance.email)
        instance.phone = validated_data.get('phone', instance.phone)

        # Re-run mock APAAR verification
        verification = apaar_service.verify(
            apaar_id=instance.apaar_id,
            name=instance.full_name,
            dob=instance.dob
        )

        now = timezone.now()
        instance.resubmission_count += 1

        if verification.get('status') == 'PENDING':
            instance.status = 'PENDING'
            instance.rejection_reason = verification.get('reason', 'Verification pending DigiLocker/APAAR gateway check')
            instance.verified_at = None
        elif verification['valid']:
            instance.status = 'VERIFIED'
            instance.verified_at = now
            instance.rejection_reason = ''
            if not instance.certificate_no:
                instance.certificate_no = instance.generate_certificate_no()
        else:
            instance.status = 'REJECTED'
            instance.rejection_reason = verification['reason']
            instance.verified_at = None
            instance.record_rejection(verification['reason'])

        instance.save()

        # Audit logs
        record_audit(
            actor=college.email,
            role='COLLEGE',
            action='STUDENT_EDITED',
            target=f"Student {instance.full_name} ({instance.apaar_id})",
            request=request
        )
        record_audit(
            actor="System (Mock APAAR)",
            role='SYSTEM',
            action='VERIFICATION_SUCCESS' if verification['valid'] else 'VERIFICATION_FAILED',
            target=f"Student {instance.apaar_id}: {instance.status} ({instance.rejection_reason or 'OK'})",
            request=request
        )

        return instance

