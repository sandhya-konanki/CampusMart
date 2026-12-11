
from rest_framework.permissions import BasePermission


class IsSeller(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.user_type == 'seller'
            and request.auth
            and request.auth.get('active_role') == 'seller'
        )
