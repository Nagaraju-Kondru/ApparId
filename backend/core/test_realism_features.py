"""
Tests for realism features:
- PENDING state & Verify-now
- Certificate authenticity & Public Verification
- College Reapply for rejected colleges
- College Bulk CSV upload & Export
- Admin College detail & masked student list & student detail
"""
import io
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status

from accounts.models import User
from core.models import College, Student

class RealismFeaturesTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin
        self.admin_user = User.objects.create_superuser(
            email="admin@aicte.gov.in",
            password="AdminPass@123",
            phone="9876543210"
        )

        # Approved College
        self.college_user = User.objects.create_user(
            email="principal@iitb.ac.in",
            password="CollegePass@123",
            role="COLLEGE",
            phone="9820000001"
        )
        self.college = College.objects.create(
            user=self.college_user,
            name="IIT Bombay",
            aicte_code="1-IITB01",
            state="Maharashtra",
            city="Mumbai",
            email="principal@iitb.ac.in",
            phone="9820000001",
            approval_status="APPROVED"
        )

        # Rejected College
        self.rejected_college_user = User.objects.create_user(
            email="director@rejected.edu.in",
            password="RejectPass@123",
            role="COLLEGE",
            phone="9820000002"
        )
        self.rejected_college = College.objects.create(
            user=self.rejected_college_user,
            name="Unaccredited College",
            aicte_code="1-UNACC01",
            state="Delhi",
            city="New Delhi",
            email="director@rejected.edu.in",
            phone="9820000002",
            approval_status="REJECTED",
            rejection_reason="Missing land ownership deed and faculty roster."
        )

        # Verified Student
        self.verified_student = Student.objects.create(
            college=self.college,
            apaar_id="100020003001",
            full_name="Aarav Sharma",
            dob="2003-05-14",
            course="B.Tech Computer Science",
            year="3rd Year",
            email="aarav.sharma@example.edu.in",
            phone="9876543210",
            status="VERIFIED"
        )
        self.verified_student.certificate_no = self.verified_student.generate_certificate_no()
        self.verified_student.save()

        # Pending Student (starts with 10003 in MOCK_REGISTRY)
        self.pending_student = Student.objects.create(
            college=self.college,
            apaar_id="100030004001",
            full_name="Kavita Nair",
            dob="2004-03-15",
            course="B.Tech Mechanical",
            year="2nd Year",
            email="kavita.nair@example.edu.in",
            phone="9876543212",
            status="PENDING",
            rejection_reason="Verification pending DigiLocker/APAAR gateway check"
        )

    def test_public_certificate_verification(self):
        """Public API can verify authentic certificate by certificate_no."""
        cert_no = self.verified_student.certificate_no
        res = self.client.get(f'/api/public/verify/{cert_no}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data['valid'])
        self.assertEqual(res.data['status'], 'VERIFIED')
        self.assertEqual(res.data['student_name'], 'Aarav Sharma')
        self.assertEqual(res.data['college_name'], 'IIT Bombay')
        # Masked APAAR
        self.assertIn('•••• ••••', res.data['apaar_id_masked'])

    def test_public_certificate_verification_invalid(self):
        """Public API returns 404 for non-existent certificate."""
        res = self.client.get('/api/public/verify/INVALID-CERT-9999/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(res.data['valid'])

    def test_college_verify_now_transitions_pending_to_verified(self):
        """Clicking Verify Now on pending student uses live check to verify."""
        self.client.force_authenticate(user=self.college_user)
        res = self.client.post(f'/api/college/students/{self.pending_student.id}/verify-now/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.pending_student.refresh_from_db()
        self.assertEqual(self.pending_student.status, 'VERIFIED')
        self.assertIsNotNone(self.pending_student.certificate_no)
        self.assertEqual(self.pending_student.resubmission_count, 1)

    def test_rejected_college_reapply(self):
        """Rejected college can view rejection and submit reapplication."""
        # Login returns rejection detail
        login_res = self.client.post('/api/auth/college/login/', {
            "email": "director@rejected.edu.in",
            "password": "RejectPass@123"
        })
        self.assertEqual(login_res.status_code, status.HTTP_400_BAD_REQUEST)
        status_in_resp = str(login_res.data.get('approval_status', [''])[0])
        self.assertEqual(status_in_resp, 'REJECTED')
        rejection_reason_val = str(login_res.data.get('rejection_reason', [''])[0])
        self.assertIn("Missing land ownership deed", rejection_reason_val)

        # Reapply
        reapply_res = self.client.post('/api/auth/college/reapply/', {
            "email": "director@rejected.edu.in",
            "password": "RejectPass@123",
            "phone": "9820009999",
            "reapplication_notes": "All required land deeds and faculty rosters have been uploaded."
        })
        self.assertEqual(reapply_res.status_code, status.HTTP_200_OK)
        self.rejected_college.refresh_from_db()
        self.assertEqual(self.rejected_college.approval_status, 'PENDING_APPROVAL')
        self.assertEqual(self.rejected_college.phone, '9820009999')
        self.assertIn("land deeds", self.rejected_college.reapplication_notes)

    def test_bulk_csv_upload_and_export(self):
        """College can bulk upload students via CSV and export records."""
        self.client.force_authenticate(user=self.college_user)

        csv_content = (
            "apaar_id,full_name,dob,course,year,email,phone\n"
            "100020003002,Priya Patel,2004-02-19,B.Tech IT,4th Year,priya@example.edu.in,9876543211\n"
            "999999999999,Unknown Student,2001-01-01,B.Tech,1st Year,bad@example.edu.in,9876543299\n"
        )
        csv_file = io.BytesIO(csv_content.encode('utf-8'))
        csv_file.name = "students.csv"

        upload_res = self.client.post(
            '/api/college/students/bulk-upload/',
            {'file': csv_file},
            format='multipart'
        )
        self.assertEqual(upload_res.status_code, status.HTTP_200_OK)
        self.assertEqual(upload_res.data['created'], 2)
        self.assertEqual(upload_res.data['verified'], 1) # Priya Patel is valid in mock registry
        self.assertEqual(upload_res.data['rejected'], 1) # Unknown student rejected

        # Export CSV
        export_res = self.client.get('/api/college/students/export-csv/')
        self.assertEqual(export_res.status_code, status.HTTP_200_OK)
        self.assertEqual(export_res['Content-Type'], 'text/csv')
        self.assertIn('attachment;', export_res['Content-Disposition'])

    def test_admin_college_detail_and_masked_student_list(self):
        """Admin can view college detail drilldown and see masked privacy fields in list."""
        self.client.force_authenticate(user=self.admin_user)

        # College detail
        detail_res = self.client.get(f'/api/admin/colleges/{self.college.id}/detail/')
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data['name'], 'IIT Bombay')
        self.assertIn('status_breakdown', detail_res.data)
        self.assertGreaterEqual(detail_res.data['status_breakdown']['total'], 1)

        # Student list masked privacy check
        list_res = self.client.get('/api/admin/students/')
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        results = list_res.data['results']
        first = results[0]
        self.assertIn('***', first['email'])
        self.assertIn('****', first['dob'])
        self.assertIn('****', first['phone'])

        # Student detail unmasked check
        student_detail_res = self.client.get(f'/api/admin/students/{self.verified_student.id}/')
        self.assertEqual(student_detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(student_detail_res.data['email'], 'aarav.sharma@example.edu.in')
        self.assertEqual(student_detail_res.data['phone'], '9876543210')
