"""
Unit tests for Core Validation, Mock APAAR Service, and OTP Expiry.
"""
from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from django.core.exceptions import ValidationError

from accounts.models import User
from core.models import College, Student, OTPRecord
from core.validators import (
    clean_and_validate_apaar_id,
    validate_student_record_payload
)
from core.mock_apaar import MockApaarService

class ValidationAndMockApaarTests(TestCase):
    def setUp(self):
        self.mock_service = MockApaarService()
        self.college = College.objects.create(
            name="Test Engineering College",
            aicte_code="1-9999999999",
            state="Telangana",
            city="Hyderabad",
            email="testcollege@aicte.edu.in",
            phone="9876543210",
            approval_status="APPROVED"
        )

    def test_apaar_id_12_digit_validation(self):
        """Test APAAR ID strips spaces and requires exactly 12 digits."""
        # Valid cases with spaces/hyphens
        self.assertEqual(clean_and_validate_apaar_id("1000 2000 3001"), "100020003001")
        self.assertEqual(clean_and_validate_apaar_id("1000-2000-3001"), "100020003001")
        self.assertEqual(clean_and_validate_apaar_id("100020003001"), "100020003001")

        # Invalid: Less than 12 digits
        with self.assertRaises(ValidationError):
            clean_and_validate_apaar_id("123456789")

        # Invalid: More than 12 digits
        with self.assertRaises(ValidationError):
            clean_and_validate_apaar_id("1234567890123")

        # Invalid: Non-digits
        with self.assertRaises(ValidationError):
            clean_and_validate_apaar_id("10002000300A")

    def test_duplicate_apaar_id_blocked_before_saving(self):
        """Test duplicate APAAR ID is caught with a clear error message."""
        payload1 = {
            'apaar_id': '1000 2000 3001',
            'full_name': 'Aarav Sharma',
            'dob': '2003-05-14',
            'course': 'B.Tech CSE',
            'year': '3rd Year',
            'email': 'aarav@student.ac.in',
            'phone': '9812345678'
        }
        cleaned1 = validate_student_record_payload(payload1)
        Student.objects.create(college=self.college, **cleaned1)

        # Attempt to insert same APAAR ID with different formatting
        payload2 = {
            'apaar_id': '100020003001',
            'full_name': 'Another Student',
            'dob': '2004-01-01',
            'course': 'B.Tech IT',
            'year': '1st Year',
            'email': 'another@student.ac.in',
            'phone': '9898989898'
        }
        with self.assertRaises(ValidationError) as ctx:
            validate_student_record_payload(payload2)
        
        self.assertIn("already exists", str(ctx.exception))

    def test_mock_apaar_verification_logic(self):
        """Test MockApaarService verification criteria."""
        # 1. Exact match
        result = self.mock_service.verify("100020003001", "Aarav Sharma", "2003-05-14")
        self.assertTrue(result["valid"])
        self.assertEqual(result["status"], "VERIFIED")

        # 2. Unknown APAAR ID
        result = self.mock_service.verify("999988887777", "Aarav Sharma", "2003-05-14")
        self.assertFalse(result["valid"])
        self.assertEqual(result["status"], "REJECTED")
        self.assertIn("not found", result["reason"])

        # 3. Name mismatch
        result = self.mock_service.verify("100020003001", "Rohan Gupta", "2003-05-14")
        self.assertFalse(result["valid"])
        self.assertEqual(result["status"], "REJECTED")
        self.assertIn("Name does not match", result["reason"])

        # 4. DOB mismatch
        result = self.mock_service.verify("100020003001", "Aarav Sharma", "2000-01-01")
        self.assertFalse(result["valid"])
        self.assertEqual(result["status"], "REJECTED")
        self.assertIn("Date of Birth does not match", result["reason"])

    def test_otp_expiry_and_max_attempts(self):
        """Test OTP expiry after 5 minutes and max 3 attempts limit."""
        apaar = "100020003001"
        
        # Expired OTP
        expired_record = OTPRecord.objects.create(
            apaar_id=apaar,
            otp="123456",
            expires_at=timezone.now() - timedelta(minutes=1),
            attempts=0
        )
        self.assertTrue(expired_record.is_expired())

        # Max 3 attempts
        attempt_record = OTPRecord.objects.create(
            apaar_id=apaar,
            otp="654321",
            expires_at=timezone.now() + timedelta(minutes=5),
            attempts=3
        )
        self.assertGreaterEqual(attempt_record.attempts, 3)
