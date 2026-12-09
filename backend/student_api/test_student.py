"""
Integration and permission tests for Student API.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.utils import timezone

from accounts.models import User
from core.models import College, Student

class StudentApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Create college
        self.college = College.objects.create(
            name="Telangana Institute of Tech",
            aicte_code="1-1112223334",
            state="Telangana",
            city="Hyderabad",
            email="tit@aicte.edu.in",
            phone="9876501234",
            approval_status="APPROVED"
        )

        # Create Verified Student
        self.verified_student = Student.objects.create(
            apaar_id="100020003001",
            full_name="Aarav Sharma",
            dob="2003-05-14",
            course="B.Tech Computer Science",
            year="3rd Year",
            email="aarav@student.ac.in",
            phone="9812345678",
            college=self.college,
            status="VERIFIED",
            verified_at=timezone.now()
        )
        self.verified_user = User.objects.create_user(
            apaar_id="100020003001",
            role="STUDENT",
            email="aarav@student.ac.in"
        )
        self.verified_student.user = self.verified_user
        self.verified_student.save()

        # Create Pending Student
        self.pending_student = Student.objects.create(
            apaar_id="100030004001",
            full_name="Kavita Nair",
            dob="2004-03-15",
            course="B.Tech IT",
            year="2nd Year",
            email="kavita@student.ac.in",
            phone="9876543210",
            college=self.college,
            status="PENDING"
        )
        self.pending_user = User.objects.create_user(
            apaar_id="100030004001",
            role="STUDENT",
            email="kavita@student.ac.in"
        )
        self.pending_student.user = self.pending_user
        self.pending_student.save()

    def test_student_can_fetch_own_profile(self):
        """Verified student can authenticate and view profile and timeline."""
        self.client.force_authenticate(user=self.verified_user)
        res = self.client.get('/api/student/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['apaar_id'], "100020003001")
        self.assertEqual(res.data['status'], "VERIFIED")

        timeline_res = self.client.get('/api/student/status-timeline/')
        self.assertEqual(timeline_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(timeline_res.data['steps']), 3)

    def test_certificate_download_only_when_verified(self):
        """Verified student receives PDF; Pending or Rejected student is blocked (403)."""
        # Verified student
        self.client.force_authenticate(user=self.verified_user)
        res = self.client.get('/api/student/certificate/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res['Content-Type'], 'application/pdf')
        self.assertIn('attachment;', res['Content-Disposition'])

        # Pending student receives 403 Forbidden
        self.client.force_authenticate(user=self.pending_user)
        blocked_res = self.client.get('/api/student/certificate/')
        self.assertEqual(blocked_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_student_token_cannot_access_college_or_admin_endpoints(self):
        """Strict role isolation: Student token must receive 403 on college/admin endpoints."""
        self.client.force_authenticate(user=self.verified_user)
        
        # Try college dashboard
        col_res = self.client.get('/api/college/dashboard/')
        self.assertEqual(col_res.status_code, status.HTTP_403_FORBIDDEN)

        # Try admin dashboard
        adm_res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(adm_res.status_code, status.HTTP_403_FORBIDDEN)
