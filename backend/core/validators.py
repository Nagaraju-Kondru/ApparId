"""
Validation utilities for APAAR Verify platform.
"""
import re
from datetime import datetime, date
from django.core.exceptions import ValidationError
from django.core.validators import validate_email

def clean_and_validate_apaar_id(apaar_id):
    """
    Strips spaces and hyphens from APAAR ID, verifies it contains exactly 12 digits.
    Raises ValidationError if invalid.
    Returns cleaned 12-digit string.
    """
    if not apaar_id:
        raise ValidationError("APAAR ID is required.")
    
    cleaned = re.sub(r'[\s\-]', '', str(apaar_id).strip())
    
    if not cleaned.isdigit():
        raise ValidationError("APAAR ID must contain only digits.")
    
    if len(cleaned) != 12:
        raise ValidationError("APAAR ID must be exactly 12 digits.")
        
    return cleaned


def validate_indian_phone(phone):
    """
    Validates Indian 10-digit mobile number, optionally prefixed with +91 or 0.
    Returns standard 10-digit phone string.
    """
    if not phone:
        raise ValidationError("Phone number is required.")
    
    cleaned = re.sub(r'[\s\-\(\)\+]', '', str(phone).strip())
    
    # Handle country code prefixes
    if cleaned.startswith('91') and len(cleaned) == 12:
        cleaned = cleaned[2:]
    elif cleaned.startswith('0') and len(cleaned) == 11:
        cleaned = cleaned[1:]
        
    if not (len(cleaned) == 10 and cleaned.isdigit() and cleaned[0] in '6789'):
        raise ValidationError("Phone number must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.")
        
    return cleaned


def validate_email_address(email):
    """
    Validates email format using Django's validate_email.
    """
    if not email:
        raise ValidationError("Email address is required.")
    cleaned = str(email).strip().lower()
    try:
        validate_email(cleaned)
    except ValidationError:
        raise ValidationError("Please provide a valid email address.")
    return cleaned


def parse_and_validate_dob(dob_value):
    """
    Parses date of birth string or date object.
    Must be a valid past date (student age between 14 and 100).
    """
    if not dob_value:
        raise ValidationError("Date of birth is required.")
    
    if isinstance(dob_value, (datetime, date)):
        parsed_date = dob_value if isinstance(dob_value, date) else dob_value.date()
    else:
        try:
            parsed_date = datetime.strptime(str(dob_value).strip(), "%Y-%m-%d").date()
        except ValueError:
            raise ValidationError("Date of birth must be in YYYY-MM-DD format.")
            
    today = date.today()
    if parsed_date >= today:
        raise ValidationError("Date of birth must be in the past.")
        
    age = today.year - parsed_date.year - ((today.month, today.day) < (parsed_date.month, parsed_date.day))
    if age < 14 or age > 100:
        raise ValidationError("Student age must be between 14 and 100 years.")
        
    return parsed_date


def validate_student_record_payload(data, current_student_id=None):
    """
    Comprehensive validator for student record payloads before saving.
    Checks:
    - Required fields: full_name, apaar_id, course, year, dob, email, phone
    - APAAR ID format and uniqueness
    - Phone and email format
    - DOB format
    """
    from core.models import Student

    required_fields = ['full_name', 'apaar_id', 'course', 'year', 'dob', 'email', 'phone']
    errors = {}
    
    for field in required_fields:
        val = data.get(field)
        if val is None or str(val).strip() == '':
            errors[field] = f"{field.replace('_', ' ').title()} is required."

    if errors:
        raise ValidationError(errors)

    cleaned_data = {}
    
    # Clean APAAR ID
    try:
        cleaned_apaar = clean_and_validate_apaar_id(data.get('apaar_id'))
        # Check uniqueness before saving
        qs = Student.objects.filter(apaar_id=cleaned_apaar)
        if current_student_id:
            qs = qs.exclude(id=current_student_id)
        existing = qs.select_related('college').first()
        if existing:
            errors['apaar_id'] = (
                f"A student with APAAR ID {cleaned_apaar} already exists in the system "
                f"(currently enrolled at '{existing.college.name}', AICTE Code: {existing.college.aicte_code}). "
                f"Institutional transfer NOC and migration release required before re-enrollment."
            )
        cleaned_data['apaar_id'] = cleaned_apaar
    except ValidationError as e:
        errors['apaar_id'] = e.messages[0]

    # Validate phone
    try:
        cleaned_data['phone'] = validate_indian_phone(data.get('phone'))
    except ValidationError as e:
        errors['phone'] = e.messages[0]

    # Validate email
    try:
        cleaned_data['email'] = validate_email_address(data.get('email'))
    except ValidationError as e:
        errors['email'] = e.messages[0]

    # Validate dob
    try:
        cleaned_data['dob'] = parse_and_validate_dob(data.get('dob'))
    except ValidationError as e:
        errors['dob'] = e.messages[0]

    cleaned_data['full_name'] = str(data.get('full_name')).strip()
    cleaned_data['course'] = str(data.get('course')).strip()
    cleaned_data['year'] = str(data.get('year')).strip()

    if errors:
        raise ValidationError(errors)

    return cleaned_data

