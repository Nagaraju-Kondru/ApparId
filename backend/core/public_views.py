"""
Public verification endpoint for APAAR Verify certificates.
Accessible without authentication.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
import random
import re
from datetime import datetime
from core.models import Student, College, ApaarRegistryRecord


class CreateApaarIdView(APIView):
    """
    Public student self-service portal to generate or register an official-style
    12-digit APAAR ID in the National Academic Bank of Credits / DigiLocker Registry.
    No external API keys required; stores record directly in the central registry database.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        full_name = request.data.get('full_name', '').strip()
        dob_raw = request.data.get('dob', '').strip()
        gender = request.data.get('gender', 'M').strip().upper()
        phone = request.data.get('phone', '').strip()
        father_name = request.data.get('father_name', '').strip()
        state_name = request.data.get('state', '').strip()
        aadhaar = request.data.get('aadhaar', '').strip()
        requested_id = request.data.get('custom_apaar_id', '').strip()

        if not full_name:
            return Response({"detail": "Full student name as per official records is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not dob_raw:
            return Response({"detail": "Date of Birth (YYYY-MM-DD) is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not phone or len(re.sub(r'\D', '', phone)) < 10:
            return Response({"detail": "Valid 10-digit mobile number is required."}, status=status.HTTP_400_BAD_REQUEST)

        # Parse DOB
        try:
            dob_parsed = datetime.strptime(dob_raw, "%Y-%m-%d").date()
        except ValueError:
            return Response({"detail": "Invalid Date of Birth format. Please use YYYY-MM-DD."}, status=status.HTTP_400_BAD_REQUEST)

        # Determine 12-digit APAAR ID
        clean_requested = re.sub(r'[\s\-]', '', requested_id)
        if clean_requested:
            if not (clean_requested.isdigit() and len(clean_requested) == 12):
                return Response({"detail": "APAAR ID must be exactly 12 numeric digits."}, status=status.HTTP_400_BAD_REQUEST)
            # Check if this ID already exists
            existing = ApaarRegistryRecord.objects.filter(apaar_id=clean_requested).first()
            if existing:
                formatted = f"{clean_requested[:4]} {clean_requested[4:8]} {clean_requested[8:]}"
                return Response({
                    "success": True,
                    "already_exists": True,
                    "apaar_id": formatted,
                    "apaar_id_raw": clean_requested,
                    "record": {
                        "full_name": existing.full_name,
                        "dob": str(existing.dob),
                        "gender": existing.gender,
                        "phone": existing.phone,
                        "father_name": existing.father_name,
                        "state": existing.state,
                        "created_at": existing.created_at.isoformat()
                    },
                    "message": "APAAR ID is already active in the National Registry."
                }, status=status.HTTP_200_OK)
            final_id = clean_requested
        else:
            # Auto-generate unique 12-digit number
            for _ in range(50):
                candidate = f"{random.randint(500000000000, 989999999999)}"
                if not ApaarRegistryRecord.objects.filter(apaar_id=candidate).exists():
                    final_id = candidate
                    break
            else:
                final_id = f"9090{random.randint(10000000, 99999999)}"

        clean_aadhaar_last4 = re.sub(r'\D', '', aadhaar)[-4:] if aadhaar else phone[-4:]

        record = ApaarRegistryRecord.objects.create(
            apaar_id=final_id,
            full_name=full_name,
            dob=dob_parsed,
            gender=gender,
            phone=phone,
            father_name=father_name,
            state=state_name,
            aadhaar_last4=clean_aadhaar_last4
        )

        formatted_id = f"{final_id[:4]} {final_id[4:8]} {final_id[8:]}"

        return Response({
            "success": True,
            "apaar_id": formatted_id,
            "apaar_id_raw": final_id,
            "record": {
                "full_name": record.full_name,
                "dob": str(record.dob),
                "gender": record.gender,
                "phone": record.phone,
                "father_name": record.father_name,
                "state": record.state,
                "created_at": record.created_at.isoformat()
            },
            "message": "Official 12-digit APAAR ID generated and registered in the National Academic Registry."
        }, status=status.HTTP_201_CREATED)

    def get(self, request):
        query = request.query_params.get('apaar_id') or request.query_params.get('query')
        if not query:
            return Response({"detail": "apaar_id parameter required."}, status=status.HTTP_400_BAD_REQUEST)
        clean = re.sub(r'[\s\-]', '', query.strip())
        record = ApaarRegistryRecord.objects.filter(apaar_id=clean).first()
        if not record:
            return Response({"found": False, "detail": "No APAAR record found with this ID."}, status=status.HTTP_404_NOT_FOUND)
        formatted = f"{record.apaar_id[:4]} {record.apaar_id[4:8]} {record.apaar_id[8:]}"
        return Response({
            "found": True,
            "apaar_id": formatted,
            "apaar_id_raw": record.apaar_id,
            "record": {
                "full_name": record.full_name,
                "dob": str(record.dob),
                "gender": record.gender,
                "phone": record.phone,
                "father_name": record.father_name,
                "state": record.state,
                "created_at": record.created_at.isoformat()
            }
        }, status=status.HTTP_200_OK)


class PublicStatsView(APIView):
    """
    Public live statistics (colleges registered, records verified).
    No personal data is exposed.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        colleges_count = College.objects.count()
        records_verified = Student.objects.filter(status='VERIFIED').count()
        return Response({
            "colleges_registered": colleges_count,
            "records_verified": records_verified,
        }, status=status.HTTP_200_OK)


class PublicCertificateVerifyView(APIView):
    """
    Public API to verify student certificate authenticity via Certificate Number
    or APAAR ID.
    """
    permission_classes = [AllowAny]

    def get(self, request, certificate_no=None):
        lookup = certificate_no or request.query_params.get('cert_no') or request.query_params.get('query')
        if not lookup:
            return Response(
                {"valid": False, "detail": "Certificate number or APAAR ID required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        clean_lookup = lookup.strip()

        # Find by certificate_no (case-insensitive) or apaar_id (digits only)
        student = Student.objects.filter(certificate_no__iexact=clean_lookup).select_related('college').first()
        if not student and clean_lookup.replace(' ', '').isdigit():
            clean_digits = clean_lookup.replace(' ', '')
            student = Student.objects.filter(apaar_id=clean_digits).select_related('college').first()

        if not student:
            return Response({
                "valid": False,
                "detail": f"No certificate record found matching '{clean_lookup}' in the National APAAR Registry."
            }, status=status.HTTP_404_NOT_FOUND)

        if student.status != 'VERIFIED':
            return Response({
                "valid": False,
                "status": student.status,
                "certificate_no": student.certificate_no,
                "detail": f"Certificate found, but record status is '{student.status}'. Only VERIFIED records have valid certificates."
            }, status=status.HTTP_400_BAD_REQUEST)

        # Mask APAAR ID (only show last 4 digits) for public view privacy
        masked_apaar = f"•••• •••• {student.apaar_id[-4:]}" if len(student.apaar_id) == 12 else student.apaar_id

        return Response({
            "valid": True,
            "status": "VERIFIED",
            "certificate_no": student.certificate_no or student.generate_certificate_no(),
            "student_name": student.full_name,
            "apaar_id_masked": masked_apaar,
            "college_name": student.college.name,
            "aicte_code": student.college.aicte_code,
            "state": student.college.state,
            "city": student.college.city,
            "course": student.course,
            "year": student.year,
            "verified_at": student.verified_at.isoformat() if student.verified_at else None,
            "issuing_authority": "All India Council for Technical Education (AICTE)",
            "message": "Certificate authenticity successfully confirmed against the National APAAR Registry."
        }, status=status.HTTP_200_OK)

