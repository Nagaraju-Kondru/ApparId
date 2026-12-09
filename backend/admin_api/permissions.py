from rest_framework.permissions import BasePermission

class IsAicteAdmin(BasePermission):
    """
    Allows access only to authenticated AICTE Administrator users.
    """
    message = "Access denied. AICTE Administrator privileges required."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == 'ADMIN')

