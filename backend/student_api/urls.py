"""
Student API URL Routing.
Prefix: /api/student/
"""
from django.urls import path
from student_api.views import (
    StudentProfileView,
    StudentTimelineView,
    StudentCertificateView
)

urlpatterns = [
    path('profile/', StudentProfileView.as_view(), name='student-profile'),
    path('status-timeline/', StudentTimelineView.as_view(), name='student-timeline'),
    path('certificate/', StudentCertificateView.as_view(), name='student-certificate'),
]
