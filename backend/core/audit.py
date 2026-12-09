"""
Audit logging helper utility.
"""
from core.models import AuditLog

def get_client_ip(request):
    """Safely extracts client IP address from HttpRequest."""
    if not request:
        return None
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0].strip()
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def record_audit(actor, role, action, target='', request=None):
    """
    Creates an AuditLog entry.
    actor: email, apaar_id, or username
    role: STUDENT, COLLEGE, ADMIN, SYSTEM
    action: action performed
    target: entity acted upon
    request: HttpRequest object (optional, for IP extraction)
    """
    ip = get_client_ip(request) if request else None
    return AuditLog.objects.create(
        actor=str(actor or 'System'),
        role=str(role or 'SYSTEM'),
        action=str(action),
        target=str(target),
        ip=ip
    )

