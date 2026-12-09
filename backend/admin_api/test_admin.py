"""
Integration and permission tests for AICTE Admin API.
"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status

from accounts.models import User
from core.models import College, Student

class AdminApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin user
        self.admin_user = User.objects.create_superuser(
            email="admin@aicte.gov.in",
            password="AdminPassword@123",
            phone="9876543210"
        )

        # College
        self.college = College.objects.create(
            name="Gujarat Tech Institute",
            aicte_code="1-GJ001",
            state="Gujarat",
            city="Ahmedabad",
            email="gti@aicte.edu.in",
            phone="9825000001",
            approval_status="PENDING_APPROVAL"
        )

    def test_admin_dashboard_metrics(self):
        """Admin can access dashboard totals."""
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/admin/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("metrics", res.data)
        self.assertEqual(res.data['metrics']['colleges_pending'], 1)

    def test_admin_approve_and_reject_college(self):
        """Admin can approve and reject pending colleges."""
        self.client.force_authenticate(user=self.admin_user)

        # Approve
        approve_res = self.client.post(f'/api/admin/colleges/{self.college.id}/approve/')
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.college.refresh_from_db()
        self.assertEqual(self.college.approval_status, 'APPROVED')

        # Reject
        reject_res = self.client.post(
            f'/api/admin/colleges/{self.college.id}/reject/',
            data={"reason": "Incomplete documentation."},
            format='json'
        )
        self.assertEqual(reject_res.status_code, status.HTTP_200_OK)
        self.college.refresh_from_db()
        self.assertEqual(self.college.approval_status, 'REJECTED')
        self.assertEqual(self.college.rejection_reason, "Incomplete documentation.")

    def test_admin_report_csv_export(self):
        """Admin can download CSV report with content type text/csv."""
        self.client.force_authenticate(user=self.admin_user)
        res = self.client.get('/api/admin/reports/export/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res['Content-Type'], 'text/csv')
        self.assertIn('attachment;', res['Content-Disposition'])
