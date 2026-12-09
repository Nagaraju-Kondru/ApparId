"""
Accounts and authentication URLs.
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from accounts.views import (
    CollegeRegisterView,
    CollegeLoginView,
    CollegeReapplyView,
    AdminLoginView,
    StudentSendOTPView,
    StudentVerifyOTPView,
    CurrentUserView
)

urlpatterns = [
    # College Auth
    path('college/register/', CollegeRegisterView.as_view(), name='college-register'),
    path('college/login/', CollegeLoginView.as_view(), name='college-login'),
    path('college/reapply/', CollegeReapplyView.as_view(), name='college-reapply'),
    
    # Admin Auth
    path('admin/login/', AdminLoginView.as_view(), name='admin-login'),
    
    # Student Auth (OTP)
    path('student/send-otp/', StudentSendOTPView.as_view(), name='student-send-otp'),
    path('student/verify-otp/', StudentVerifyOTPView.as_view(), name='student-verify-otp'),
    
    # JWT Token Refresh
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    
    # Me
    path('me/', CurrentUserView.as_view(), name='current-user'),
]

