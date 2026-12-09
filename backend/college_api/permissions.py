from rest_framework.permissions import BasePermission

class IsCollege(BasePermission):
    """
    Allows access only to authenticated College users whose institution
    is approved by AICTE Admin.
    """
    message = "Access denied. Approved AICTE College credentials required."

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.role == 'COLLEGE'):
            return False
        
        if not hasattr(user, 'college_profile') or not user.college_profile:
            return False
            
        return user.college_profile.approval_status == 'APPROVED'

