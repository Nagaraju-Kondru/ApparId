"""
Integration and permission tests for College API.
"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status

from accounts.models import User
from core.models import College, Student

class CollegeApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # College A
        self.college_a_user = User.objects.create_user(
            email="collegea@aicte.edu.in",
            password="Password123",
            role="COLLEGE"
        )
        self.college_a = College.objects.create(
            user=self.college_a_user,
            name="College A",
            aicte_code="1-AAAA1111",
            state="Maharashtra",
            city="Pune",
            email="collegea@aicte.edu.in",
            phone="9822000001",
            approval_status="APPROVED"
        )

        # College B
        self.college_b_user = User.objects.create_user(
            email="collegeb@aicte.edu.in",
            password="Password123",
            role="COLLEGE"
        )
        self.college_b = College.objects.create(
            user=self.college_b_user,
            name="College B",
            aicte_code="1-BBBB2222",
            state="Karnataka",
            city="Bengaluru",
            email="collegeb@aicte.edu.in",
            phone="9845000002",
            approval_status="APPROVED"
        )

        # Student in College B
        self.student_b = Student.objects.create(
            apaar_id="100020003002",
            full_name="Priya Patel",
            dob="2004-02-19",
            course="B.Tech IT",
            year="2nd Year",
            email="priya@student.ac.in",
            phone="9823456789",
            college=self.college_b,
            status="VERIFIED"
        )

    def test_college_token_cannot_access_admin_api(self):
        """College role must be blocked (403) from AICTE Admin endpoints."""
        self.client.force_authenticate(user=self.college_a_user)
        res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_college_cannot_access_or_edit_another_colleges_student(self):
        """College A must receive 404 when querying College B's student."""
        self.client.force_authenticate(user=self.college_a_user)
        res = self.client.get(f'/api/college/students/{self.student_b.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_add_student_runs_automatic_verification(self):
        """Adding a student triggers automatic mock APAAR verification."""
        self.client.force_authenticate(user=self.college_a_user)
        # 100020003001 is Aarav Sharma, dob: 2003-05-14 in Mock Registry
        payload = {
            "apaar_id": "1000 2000 3001",
            "full_name": "Aarav Sharma",
            "dob": "2003-05-14",
            "course": "B.Tech Computer Science",
            "year": "3rd Year",
            "email": "aarav.test@student.ac.in",
            "phone": "9876500001"
        }
        res = self.client.post('/api/college/students/', data=payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['status'], 'VERIFIED')
        self.assertEqual(res.data['apaar_id'], '100020003001')

    def test_add_mismatched_student_sets_rejected_status(self):
        """Adding student with mismatch sets REJECTED and provides reason."""
        self.client.force_authenticate(user=self.college_a_user)
        payload = {
            "apaar_id": "1000 2000 3003",
            "full_name": "Wrong Name Deshmukh", # Mismatch
            "dob": "2002-11-08",
            "course": "B.Tech Mechanical",
            "year": "4th Year",
            "email": "rohan.wrong@student.ac.in",
            "phone": "9876500002"
        }
        res = self.client.post('/api/college/students/', data=payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['status'], 'REJECTED')
        self.assertIn("Name does not match", res.data['rejection_reason'])
