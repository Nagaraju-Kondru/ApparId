"""
College API URL Routing.
Prefix: /api/college/
"""
from django.urls import path
from college_api.views import (
    CollegeDashboardView,
    CollegeStudentListView,
    CollegeStudentDetailView,
    CollegeStudentResubmitView,
    CollegeStudentVerifyNowView,
    CollegeStudentVerifyPendingView,
    CollegeBulkUploadView,
    CollegeSampleCsvView,
    CollegeExportCsvView
)

urlpatterns = [
    path('dashboard/', CollegeDashboardView.as_view(), name='college-dashboard'),
    path('students/', CollegeStudentListView.as_view(), name='college-students-list'),
    path('students/verify-pending/', CollegeStudentVerifyPendingView.as_view(), name='college-students-verify-pending'),
    path('students/bulk-upload/', CollegeBulkUploadView.as_view(), name='college-students-bulk-upload'),
    path('students/sample-csv/', CollegeSampleCsvView.as_view(), name='college-students-sample-csv'),
    path('students/export-csv/', CollegeExportCsvView.as_view(), name='college-students-export-csv'),
    path('students/<int:id>/', CollegeStudentDetailView.as_view(), name='college-student-detail'),
    path('students/<int:id>/resubmit/', CollegeStudentResubmitView.as_view(), name='college-student-resubmit'),
    path('students/<int:id>/verify-now/', CollegeStudentVerifyNowView.as_view(), name='college-student-verify-now'),
]
