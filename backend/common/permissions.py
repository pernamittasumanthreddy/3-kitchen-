from enum import StrEnum

from rest_framework.permissions import BasePermission


class RoleCode(StrEnum):
    SUPER_ADMIN = "SUPER_ADMIN"
    RESTAURANT_OWNER = "RESTAURANT_OWNER"
    RESTAURANT_MANAGER = "RESTAURANT_MANAGER"
    HEAD_CHEF = "HEAD_CHEF"
    KITCHEN_STAFF = "KITCHEN_STAFF"
    INVENTORY_MANAGER = "INVENTORY_MANAGER"
    PURCHASE_MANAGER = "PURCHASE_MANAGER"
    ANALYST = "ANALYST"


SELF_REGISTRATION_ROLES = {
    RoleCode.RESTAURANT_OWNER,
    RoleCode.RESTAURANT_MANAGER,
    RoleCode.HEAD_CHEF,
    RoleCode.KITCHEN_STAFF,
    RoleCode.INVENTORY_MANAGER,
    RoleCode.PURCHASE_MANAGER,
    RoleCode.ANALYST,
}

ADMIN_ROLES = {RoleCode.SUPER_ADMIN, RoleCode.RESTAURANT_OWNER}


def get_user_role_code(user) -> str | None:
    if not user or not user.is_authenticated:
        return None
    role = getattr(user, "role", None)
    return getattr(role, "code", None)


class HasAnyRole(BasePermission):
    """Allow access only if the authenticated user holds one of `allowed_roles`."""

    allowed_roles: set[str] = set()

    def has_permission(self, request, view) -> bool:
        role_code = get_user_role_code(request.user)
        if not role_code:
            return False
        if role_code == RoleCode.SUPER_ADMIN:
            return True
        allowed = getattr(view, "allowed_roles", self.allowed_roles)
        return role_code in allowed


class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view) -> bool:
        return get_user_role_code(request.user) == RoleCode.SUPER_ADMIN


class IsAdminOrOwner(BasePermission):
    def has_permission(self, request, view) -> bool:
        return get_user_role_code(request.user) in ADMIN_ROLES
