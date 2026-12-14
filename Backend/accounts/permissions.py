from rest_framework.permissions import BasePermission


class IsAdminUserRole(BasePermission):

    def has_permission(self, request, view):

        print("USERNAME:", request.user.username)
        print("AUTHENTICATED:", request.user.is_authenticated)
        print("ROLE:", request.user.role)
        print("SUPERUSER:", request.user.is_superuser)

        return (
            request.user.is_authenticated
            and request.user.is_superuser
            and request.user.role == "ADMIN"
        )