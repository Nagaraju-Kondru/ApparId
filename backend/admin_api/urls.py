"""
Admin API URL Routing.
Prefix: /api/admin/
"""
from django.urls import path
from admin_api.views import (
    AdminDashboardView,
    AdminChartStudentsByStateView,
    AdminChartVerificationStatusView,
    AdminCollegeListView,
    AdminCollegeApproveView,
    AdminCollegeRejectView,
    AdminCollegeDetailView,
    AdminStudentListView,
    AdminStudentDetailView,
    AdminStudentVerifyNowView,
    AdminReportExportView,
    AdminAuditLogListView
)

urlpatterns = [
    path('dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('charts/students-by-state/', AdminChartStudentsByStateView.as_view(), name='admin-chart-state'),
    path('charts/verification-status/', AdminChartVerificationStatusView.as_view(), name='admin-chart-status'),
    path('colleges/', AdminCollegeListView.as_view(), name='admin-colleges-list'),
    path('colleges/<int:id>/detail/', AdminCollegeDetailView.as_view(), name='admin-college-detail'),
    path('colleges/<int:id>/approve/', AdminCollegeApproveView.as_view(), name='admin-college-approve'),
    path('colleges/<int:id>/reject/', AdminCollegeRejectView.as_view(), name='admin-college-reject'),
    path('students/', AdminStudentListView.as_view(), name='admin-students-list'),
    path('students/<int:id>/', AdminStudentDetailView.as_view(), name='admin-student-detail'),
    path('students/<int:id>/verify-now/', AdminStudentVerifyNowView.as_view(), name='admin-student-verify-now'),
    path('reports/export/', AdminReportExportView.as_view(), name='admin-reports-export'),
    path('audit-logs/', AdminAuditLogListView.as_view(), name='admin-audit-logs'),
]
