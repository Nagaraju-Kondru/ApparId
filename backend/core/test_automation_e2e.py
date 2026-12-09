"""
Complete Automation E2E Lifecycle Test for APAAR Verify.
Tests the entire multi-stakeholder flow:
1. College self-registers (PENDING_APPROVAL)
2. College login blocked prior to approval
3. AICTE Admin logs in and approves college
4. College logs in successfully with JWT
5. College adds a student matching Mock APAAR registry -> auto-verified
6. College adds a student with mismatched name -> auto-rejected with reason
7. College edits rejected student record and resubmits -> becomes verified
8. Student requests OTP for APAAR ID
9. Student verifies OTP, receives JWT, views profile & 3-step timeline
10. Student downloads verified PDF certificate (content-type: application/pdf)
11. AICTE Admin views dashboard metrics, state charts, status donut chart
12. AICTE Admin exports filtered CSV report
13. AICTE Admin inspects system audit trail capturing all the above actions
"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from accounts.models import User
from core.models import College, Student, AuditLog, OTPRecord

class FullAutomationLifecycleTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Create AICTE Admin account
        self.admin_user = User.objects.create_superuser(
            email="admin@aicte.gov.in",
            password="AdminPassword@123",
            phone="9876543210"
        )

    def test_complete_automation_lifecycle(self):
        # -----------------------------------------------------------
        # STEP 1: College Self-Registration
        # -----------------------------------------------------------
        reg_payload = {
            "name": "Karpagam College of Engineering",
            "aicte_code": "1-9988776655",
            "state": "Tamil Nadu",
            "city": "Coimbatore",
            "email": "karpagam@aicte.edu.in",
            "phone": "9843012345",
            "password": "CollegePassword@123"
        }
        res = self.client.post('/api/auth/college/register/', reg_payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        college_id = res.data['college']['id']
        self.assertEqual(res.data['college']['approval_status'], 'PENDING_APPROVAL')

        # -----------------------------------------------------------
        # STEP 2: College Login Blocked Before Approval
        # -----------------------------------------------------------
        login_res = self.client.post('/api/auth/college/login/', {
            "email": "karpagam@aicte.edu.in",
            "password": "CollegePassword@123"
        }, format='json')
        self.assertEqual(login_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pending approval", str(login_res.data))

        # -----------------------------------------------------------
        # STEP 3: Admin Logs In and Approves the College
        # -----------------------------------------------------------
        admin_login = self.client.post('/api/auth/admin/login/', {
            "email": "admin@aicte.gov.in",
            "password": "AdminPassword@123"
        }, format='json')
        self.assertEqual(admin_login.status_code, status.HTTP_200_OK)
        admin_token = admin_login.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        approve_res = self.client.post(f'/api/admin/colleges/{college_id}/approve/')
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.assertEqual(approve_res.data['college']['approval_status'], 'APPROVED')

        # -----------------------------------------------------------
        # STEP 4: College Logs In Successfully After Approval
        # -----------------------------------------------------------
        self.client.credentials()  # Clear auth
        col_login = self.client.post('/api/auth/college/login/', {
            "email": "karpagam@aicte.edu.in",
            "password": "CollegePassword@123"
        }, format='json')
        self.assertEqual(col_login.status_code, status.HTTP_200_OK)
        college_token = col_login.data['tokens']['access']

        # -----------------------------------------------------------
        # STEP 5: College Enrolls a Verified Student
        # -----------------------------------------------------------
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {college_token}')
        student_verified_payload = {
            "apaar_id": "1000 2000 3001",
            "full_name": "Aarav Sharma",
            "dob": "2003-05-14",
            "course": "B.Tech Computer Science & Engineering",
            "year": "3rd Year",
            "email": "aarav.sharma@student.ac.in",
            "phone": "9812345678"
        }
        add_v_res = self.client.post('/api/college/students/', student_verified_payload, format='json')
        self.assertEqual(add_v_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(add_v_res.data['status'], 'VERIFIED')
        self.assertEqual(add_v_res.data['apaar_id'], '100020003001')

        # -----------------------------------------------------------
        # STEP 6: College Enrolls a Mismatched Student -> Status REJECTED
        # -----------------------------------------------------------
        student_rejected_payload = {
            "apaar_id": "1000 2000 3002",
            "full_name": "Incorrect Name Patel", # Mismatch: expected Priya Patel
            "dob": "2004-02-19",
            "course": "B.Tech Information Technology",
            "year": "2nd Year",
            "email": "priya.incorrect@student.ac.in",
            "phone": "9823456789"
        }
        add_r_res = self.client.post('/api/college/students/', student_rejected_payload, format='json')
        self.assertEqual(add_r_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(add_r_res.data['status'], 'REJECTED')
        rejected_student_id = add_r_res.data['id']
        self.assertIn("Name does not match", add_r_res.data['rejection_reason'])

        # -----------------------------------------------------------
        # STEP 7: College Edits Rejected Student & Resubmits -> Status VERIFIED
        # -----------------------------------------------------------
        edit_payload = {
            "full_name": "Priya Patel", # Corrected name
            "dob": "2004-02-19",
            "course": "B.Tech Information Technology",
            "year": "2nd Year",
            "email": "priya.patel@student.ac.in",
            "phone": "9823456789"
        }
        edit_res = self.client.put(f'/api/college/students/{rejected_student_id}/', edit_payload, format='json')
        self.assertEqual(edit_res.status_code, status.HTTP_200_OK)
        self.assertEqual(edit_res.data['status'], 'VERIFIED')
        self.assertEqual(edit_res.data['rejection_reason'], '')

        # -----------------------------------------------------------
        # STEP 8: Student Sends OTP for Login
        # -----------------------------------------------------------
        self.client.credentials()  # Clear auth
        otp_req = self.client.post('/api/auth/student/send-otp/', {
            "apaar_id": "1000 2000 3001"
        }, format='json')
        self.assertEqual(otp_req.status_code, status.HTTP_200_OK)
        otp_val = otp_req.data.get('demo_otp')
        self.assertTrue(bool(otp_val))

        # -----------------------------------------------------------
        # STEP 9: Student Verifies OTP and Fetches Profile & Timeline
        # -----------------------------------------------------------
        otp_verify = self.client.post('/api/auth/student/verify-otp/', {
            "apaar_id": "1000 2000 3001",
            "otp": otp_val
        }, format='json')
        self.assertEqual(otp_verify.status_code, status.HTTP_200_OK)
        student_token = otp_verify.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {student_token}')
        profile_res = self.client.get('/api/student/profile/')
        self.assertEqual(profile_res.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_res.data['apaar_id'], '100020003001')
        self.assertEqual(profile_res.data['status'], 'VERIFIED')

        timeline_res = self.client.get('/api/student/status-timeline/')
        self.assertEqual(timeline_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(timeline_res.data['steps']), 3)
        self.assertEqual(timeline_res.data['steps'][0]['status'], 'completed')
        self.assertEqual(timeline_res.data['steps'][2]['status'], 'completed')

        # -----------------------------------------------------------
        # STEP 10: Student Downloads Verified PDF Certificate
        # -----------------------------------------------------------
        cert_res = self.client.get('/api/student/certificate/')
        self.assertEqual(cert_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cert_res['Content-Type'], 'application/pdf')
        self.assertIn('attachment;', cert_res['Content-Disposition'])

        # -----------------------------------------------------------
        # STEP 11: AICTE Admin Views Dashboard Analytics & Charts
        # -----------------------------------------------------------
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        dash_res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(dash_res.data['metrics']['students'], 2)
        self.assertGreaterEqual(dash_res.data['metrics']['verified'], 2)

        chart_state = self.client.get('/api/admin/charts/students-by-state/')
        self.assertEqual(chart_state.status_code, status.HTTP_200_OK)
        self.assertTrue(any(item['state'] == 'Tamil Nadu' for item in chart_state.data))

        chart_status = self.client.get('/api/admin/charts/verification-status/')
        self.assertEqual(chart_status.status_code, status.HTTP_200_OK)
        self.assertEqual(len(chart_status.data), 3)

        # -----------------------------------------------------------
        # STEP 12: AICTE Admin Exports CSV Report
        # -----------------------------------------------------------
        report_res = self.client.get('/api/admin/reports/export/?state=Tamil+Nadu')
        self.assertEqual(report_res.status_code, status.HTTP_200_OK)
        self.assertEqual(report_res['Content-Type'], 'text/csv')
        csv_content = report_res.content.decode('utf-8')
        self.assertIn('Aarav Sharma', csv_content)
        self.assertIn('Priya Patel', csv_content)

        # -----------------------------------------------------------
        # STEP 13: AICTE Admin Inspects System Audit Logs
        # -----------------------------------------------------------
        audit_res = self.client.get('/api/admin/audit-logs/')
        self.assertEqual(audit_res.status_code, status.HTTP_200_OK)
        self.assertGreater(audit_res.data['count'], 5)

