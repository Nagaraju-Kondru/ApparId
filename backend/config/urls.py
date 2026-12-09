"""
Root URL configuration for APAAR Verify platform.
"""
from django.contrib import admin
from django.urls import path, include
from core.public_views import (
    PublicCertificateVerifyView,
    PublicStatsView,
    CreateApaarIdView
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/student/', include('student_api.urls')),
    path('api/college/', include('college_api.urls')),
    path('api/admin/', include('admin_api.urls')),
    path('api/public/stats/', PublicStatsView.as_view(), name='public-stats'),
    path('api/public/apaar/create/', CreateApaarIdView.as_view(), name='public-apaar-create'),
    path('api/public/apaar/lookup/', CreateApaarIdView.as_view(), name='public-apaar-lookup'),
    path('api/public/verify/<str:certificate_no>/', PublicCertificateVerifyView.as_view(), name='public-verify-detail'),
    path('api/public/verify/', PublicCertificateVerifyView.as_view(), name='public-verify'),
]

