from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone

class UserManager(BaseUserManager):
    """Custom user manager supporting email-based and apaar_id-based accounts."""
    
    def create_user(self, email=None, password=None, role='STUDENT', **extra_fields):
        if not email and role in ['COLLEGE', 'ADMIN']:
            raise ValueError('Email address is required for College and Admin accounts.')
        if email:
            email = self.normalize_email(email)
        
        user = self.model(email=email, role=role, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = (
        ('STUDENT', 'Student'),
        ('COLLEGE', 'College'),
        ('ADMIN', 'AICTE Admin'),
    )

    email = models.EmailField(unique=True, null=True, blank=True)
    apaar_id = models.CharField(max_length=12, unique=True, null=True, blank=True, db_index=True)
    phone = models.CharField(max_length=15, blank=True, default='')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='STUDENT')
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-created_at']

    def __str__(self):
        if self.role == 'STUDENT':
            return f"Student ({self.apaar_id})"
        return f"{self.email} ({self.role})"

