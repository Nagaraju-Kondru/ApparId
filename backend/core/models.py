import hashlib
from django.db import models
from django.conf import settings
from django.utils import timezone

class College(models.Model):
    APPROVAL_CHOICES = (
        ('PENDING_APPROVAL', 'Pending Approval'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='college_profile',
        null=True,
        blank=True
    )
    name = models.CharField(max_length=255)
    aicte_code = models.CharField(max_length=100, unique=True, db_index=True)
    state = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    approval_status = models.CharField(
        max_length=30,
        choices=APPROVAL_CHOICES,
        default='PENDING_APPROVAL'
    )
    rejection_reason = models.TextField(blank=True, default='')
    reapplication_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'College'
        verbose_name_plural = 'Colleges'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.aicte_code})"


class Student(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('VERIFIED', 'Verified'),
        ('REJECTED', 'Rejected'),
    )

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='student_profile',
        null=True,
        blank=True
    )
    apaar_id = models.CharField(max_length=12, unique=True, db_index=True)
    full_name = models.CharField(max_length=255)
    dob = models.DateField(help_text="Date of birth YYYY-MM-DD")
    course = models.CharField(max_length=150)
    year = models.CharField(max_length=50)
    email = models.EmailField()
    phone = models.CharField(max_length=15)
    college = models.ForeignKey(College, on_delete=models.CASCADE, related_name='students')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    rejection_reason = models.TextField(blank=True, default='')
    
    # Audit & Rejection History
    resubmission_count = models.IntegerField(default=0)
    rejection_history = models.JSONField(default=list, blank=True)
    
    # Certificate authenticity
    certificate_no = models.CharField(
        max_length=64,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
        help_text="Unique public verifiable certificate ID"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    verified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Student'
        verbose_name_plural = 'Students'
        ordering = ['-created_at']

    def generate_certificate_no(self):
        """Generates a verifiable unique certificate code."""
        if not self.certificate_no:
            digest = hashlib.sha256(f"{self.apaar_id}-{self.dob}-{settings.SECRET_KEY[:10]}".encode()).hexdigest()[:8].upper()
            self.certificate_no = f"APAAR-{self.apaar_id[:4]}-{self.apaar_id[4:8]}-{digest}"
        return self.certificate_no

    def record_rejection(self, reason):
        """Appends to rejection history."""
        self.rejection_reason = reason
        self.status = 'REJECTED'
        history_item = {
            "attempt": self.resubmission_count + 1,
            "reason": reason,
            "timestamp": timezone.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        if not isinstance(self.rejection_history, list):
            self.rejection_history = []
        self.rejection_history.append(history_item)

    def __str__(self):
        return f"{self.full_name} ({self.apaar_id}) - {self.status}"


class AuditLog(models.Model):
    actor = models.CharField(max_length=255)
    role = models.CharField(max_length=50)
    action = models.CharField(max_length=100)
    target = models.CharField(max_length=255, blank=True, default='')
    ip = models.CharField(max_length=50, blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Audit Log'
        verbose_name_plural = 'Audit Logs'
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp:%Y-%m-%d %H:%M}] {self.role}:{self.actor} -> {self.action} on {self.target}"


class OTPRecord(models.Model):
    apaar_id = models.CharField(max_length=12, db_index=True)
    otp = models.CharField(max_length=6)
    attempts = models.IntegerField(default=0)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'OTP Record'
        verbose_name_plural = 'OTP Records'
        ordering = ['-created_at']

    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        return f"OTP for {self.apaar_id} (used={self.is_used})"


class ApaarRegistryRecord(models.Model):
    """
    Simulated National DigiLocker / ABC / APAAR Central Registry Table.
    Stores APAAR IDs generated by students through the APAAR/ABC portal.
    """
    apaar_id = models.CharField(max_length=12, unique=True, db_index=True)
    full_name = models.CharField(max_length=255)
    dob = models.DateField(help_text="Date of birth YYYY-MM-DD")
    gender = models.CharField(max_length=10, default='M')
    phone = models.CharField(max_length=15)
    father_name = models.CharField(max_length=255, blank=True, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    aadhaar_last4 = models.CharField(max_length=4, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'APAAR Registry Record'
        verbose_name_plural = 'APAAR Registry Records'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.full_name} ({self.apaar_id})"
