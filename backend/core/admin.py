from django.contrib import admin
from core.models import College, Student, AuditLog, OTPRecord

@admin.register(College)
class CollegeAdmin(admin.ModelAdmin):
    list_display = ('name', 'aicte_code', 'state', 'city', 'approval_status', 'created_at')
    list_filter = ('approval_status', 'state')
    search_fields = ('name', 'aicte_code', 'email')
    ordering = ('-created_at',)


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ('apaar_id', 'full_name', 'college', 'course', 'year', 'status', 'created_at')
    list_filter = ('status', 'course', 'year', 'college__state')
    search_fields = ('apaar_id', 'full_name', 'email', 'phone')
    ordering = ('-created_at',)


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'role', 'actor', 'action', 'target', 'ip')
    list_filter = ('role', 'action')
    search_fields = ('actor', 'target', 'action')
    readonly_fields = ('actor', 'role', 'action', 'target', 'ip', 'timestamp')
    ordering = ('-timestamp',)


@admin.register(OTPRecord)
class OTPRecordAdmin(admin.ModelAdmin):
    list_display = ('apaar_id', 'otp', 'attempts', 'is_used', 'expires_at', 'created_at')
    search_fields = ('apaar_id',)
    ordering = ('-created_at',)

