from rest_framework.permissions import BasePermission

class IsStudent(BasePermission):
    """
    Allows access only to authenticated users with role STUDENT
    and an associated student profile.
    """
    message = "Access denied. Student authentication required."

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.role == 'STUDENT'):
            return False
        return hasattr(user, 'student_profile') and user.student_profile is not None

