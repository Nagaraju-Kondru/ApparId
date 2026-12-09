"""
Serializers for Student API.
"""
from rest_framework import serializers
from core.models import Student, College

class StudentCollegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = College
        fields = ['id', 'name', 'aicte_code', 'state', 'city']


class StudentProfileSerializer(serializers.ModelSerializer):
    college = StudentCollegeSerializer(read_only=True)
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
            'college',
            'certificate_no',
            'created_at',
            'verified_at'
        ]
        read_only_fields = fields

    def get_formatted_apaar(self, obj):
        val = str(obj.apaar_id)
        if len(val) == 12:
            return f"{val[:4]} {val[4:8]} {val[8:]}"
        return val

