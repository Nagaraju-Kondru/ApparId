"""
Authentication views for APAAR Verify platform.
"""
import random
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from core.models import College, Student, OTPRecord
from core.audit import record_audit
from accounts.serializers import (
    CollegeRegistrationSerializer,
    CollegeLoginSerializer,
    CollegeReapplySerializer,
    AdminLoginSerializer,
    StudentSendOTPSerializer,
    StudentVerifyOTPSerializer
)

def get_tokens_for_user(user):
    """Generate refresh and access JWT with role claims."""
    refresh = RefreshToken.for_user(user)
    refresh['role'] = user.role
    refresh['email'] = user.email or ''
    refresh['apaar_id'] = user.apaar_id or ''
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class CollegeRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CollegeRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            college = serializer.save()
            record_audit(
                actor=college.email,
                role='COLLEGE',
                action='COLLEGE_REGISTERED',
                target=f"College: {college.name} ({college.aicte_code})",
                request=request
            )
            return Response({
                "message": "College registration submitted successfully. AICTE approval is pending.",
                "college": {
                    "id": college.id,
                    "name": college.name,
                    "aicte_code": college.aicte_code,
                    "email": college.email,
                    "approval_status": college.approval_status
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CollegeLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CollegeLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            college = serializer.validated_data['college']
            tokens = get_tokens_for_user(user)
            
            record_audit(
                actor=user.email,
                role='COLLEGE',
                action='LOGIN',
                target=f"College: {college.name}",
                request=request
            )
            
            return Response({
                "message": "Login successful.",
                "tokens": tokens,
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "role": user.role,
                },
                "college": {
                    "id": college.id,
                    "name": college.name,
                    "aicte_code": college.aicte_code,
                    "state": college.state,
                    "city": college.city,
                    "approval_status": college.approval_status
                }
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CollegeReapplyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CollegeReapplySerializer(data=request.data)
        if serializer.is_valid():
            college = serializer.save()
            record_audit(
                actor=college.email,
                role='COLLEGE',
                action='COLLEGE_REAPPLIED',
                target=f"College: {college.name} ({college.aicte_code})",
                request=request
            )
            return Response({
                "message": "Reapplication submitted successfully. Your updated institutional details are now pending AICTE review.",
                "approval_status": college.approval_status,
                "college": {
                    "id": college.id,
                    "name": college.name,
                    "aicte_code": college.aicte_code,
                    "email": college.email,
                    "phone": college.phone,
                    "city": college.city,
                    "state": college.state,
                    "reapplication_notes": college.reapplication_notes
                }
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



class AdminLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            tokens = get_tokens_for_user(user)
            
            record_audit(
                actor=user.email,
                role='ADMIN',
                action='LOGIN',
                target="AICTE Admin Portal",
                request=request
            )
            
            return Response({
                "message": "AICTE Admin login successful.",
                "tokens": tokens,
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "role": user.role,
                }
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StudentSendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentSendOTPSerializer(data=request.data)
        if serializer.is_valid():
            apaar_id = serializer.validated_data['apaar_id']
            student = Student.objects.get(apaar_id=apaar_id)
            
            # Generate 6-digit OTP
            otp = f"{random.randint(100000, 999999):06d}"
            
            # Save OTP record valid for 5 minutes
            expires_at = timezone.now() + timedelta(minutes=5)
            OTPRecord.objects.create(
                apaar_id=apaar_id,
                otp=otp,
                expires_at=expires_at,
                attempts=0
            )
            
            # Log for demo mode
            if settings.OTP_DEMO_MODE:
                print(f"\n==========================================")
                print(f"[OTP DEMO MODE] Generated OTP for APAAR ID {apaar_id}: {otp}")
                print(f"==========================================\n")
                
            resp_data = {
                "message": f"OTP sent to registered mobile ending with ***{student.phone[-4:] if len(student.phone) >= 4 else '****'}.",
                "apaar_id": apaar_id,
                "expires_in_seconds": 300
            }
            
            # Include OTP in response when OTP_DEMO_MODE is true for instant testing & demo
            if settings.OTP_DEMO_MODE:
                resp_data["demo_otp"] = otp
                
            return Response(resp_data, status=status.HTTP_200_OK)
            
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StudentVerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentVerifyOTPSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            student = serializer.validated_data['student']
            tokens = get_tokens_for_user(user)
            
            record_audit(
                actor=student.apaar_id,
                role='STUDENT',
                action='LOGIN',
                target=f"Student Profile ({student.full_name})",
                request=request
            )
            
            return Response({
                "message": "Student authentication successful.",
                "tokens": tokens,
                "user": {
                    "id": user.id,
                    "apaar_id": user.apaar_id,
                    "role": user.role,
                },
                "student": {
                    "id": student.id,
                    "apaar_id": student.apaar_id,
                    "full_name": student.full_name,
                    "status": student.status,
                    "course": student.course,
                    "college_name": student.college.name
                }
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        data = {
            "id": user.id,
            "role": user.role,
            "email": user.email,
            "apaar_id": user.apaar_id
        }
        
        if user.role == 'COLLEGE':
            try:
                college = user.college_profile
                data['college'] = {
                    "id": college.id,
                    "name": college.name,
                    "aicte_code": college.aicte_code,
                    "state": college.state,
                    "city": college.city,
                    "approval_status": college.approval_status
                }
            except College.DoesNotExist:
                data['college'] = None
                
        elif user.role == 'STUDENT':
            try:
                student = user.student_profile
                data['student'] = {
                    "id": student.id,
                    "apaar_id": student.apaar_id,
                    "full_name": student.full_name,
                    "status": student.status,
                    "course": student.course,
                    "year": student.year,
                    "college_name": student.college.name
                }
            except Student.DoesNotExist:
                data['student'] = None
                
        return Response(data, status=status.HTTP_200_OK)

