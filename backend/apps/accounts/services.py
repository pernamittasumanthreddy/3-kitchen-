import hashlib
import secrets
from datetime import UTC, datetime

from django.contrib.auth import authenticate
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.tokens import RefreshToken

from common.permissions import SELF_REGISTRATION_ROLES, RoleCode

from .models import (
    LoginActivity,
    PasswordResetToken,
    Permission,
    Role,
    RolePermission,
    User,
    UserSession,
)

ROLE_DEFINITIONS: dict[str, tuple[str, str, list[str]]] = {
    RoleCode.SUPER_ADMIN: (
        "Super Administrator",
        "Platform-wide governance, security, audit logs, and tenant administration.",
        [
            "accounts.*",
            "restaurants.*",
            "branches.*",
            "inventory.*",
            "forecasting.*",
            "kitchen.*",
            "procurement.*",
            "analytics.*",
            "audit.*",
        ],
    ),
    RoleCode.RESTAURANT_OWNER: (
        "Restaurant Owner",
        "Multi-branch oversight, profitability, approvals, and configuration.",
        [
            "accounts.manage_team",
            "restaurants.*",
            "branches.*",
            "menu.*",
            "inventory.*",
            "forecasting.*",
            "waste.*",
            "procurement.*",
            "analytics.*",
            "assistant.*",
        ],
    ),
    RoleCode.RESTAURANT_MANAGER: (
        "Restaurant Manager",
        "Daily branch operations, staffing, menu availability, and forecasting.",
        [
            "branches.view",
            "menu.*",
            "inventory.view",
            "forecasting.*",
            "preparation.*",
            "kitchen.*",
            "staff.*",
            "analytics.view",
            "assistant.ask",
        ],
    ),
    RoleCode.HEAD_CHEF: (
        "Head Chef",
        "Kitchen display supervision, recipes, prep planning, and waste tracking.",
        [
            "menu.view",
            "recipes.*",
            "preparation.*",
            "kitchen.*",
            "waste.*",
            "freshness.view",
            "staff.schedule",
            "assistant.ask",
        ],
    ),
    RoleCode.KITCHEN_STAFF: (
        "Kitchen Staff",
        "Station preparation execution, task status updates, and batch usage logs.",
        ["kitchen.tasks", "preparation.view", "recipes.view", "freshness.view"],
    ),
    RoleCode.INVENTORY_MANAGER: (
        "Inventory Manager",
        "Stock-in/out, batch expiry tracking, FEFO enforcement, and waste logging.",
        ["inventory.*", "ingredients.*", "freshness.*", "waste.record", "procurement.request"],
    ),
    RoleCode.PURCHASE_MANAGER: (
        "Purchase Manager",
        "Supplier evaluation, purchase requests, purchase orders, and delivery logs.",
        ["procurement.*", "suppliers.*", "inventory.view", "costing.view"],
    ),
    RoleCode.ANALYST: (
        "Analyst",
        "Forecast evaluation, menu profitability, waste analytics, and exports.",
        ["analytics.*", "forecasting.view", "waste.view", "costing.view", "assistant.ask"],
    ),
}


def ensure_default_roles() -> dict[str, Role]:
    """Idempotently create the 8 system roles and default permission links."""
    roles_by_code: dict[str, Role] = {}
    for code, (name, description, perm_codes) in ROLE_DEFINITIONS.items():
        role, _ = Role.objects.get_or_create(
            code=code,
            defaults={"name": name, "description": description, "is_system": True},
        )
        roles_by_code[code] = role
        for perm_code in perm_codes:
            module = perm_code.split(".", 1)[0]
            perm, _ = Permission.objects.get_or_create(
                code=perm_code,
                defaults={"module": module, "description": f"Access right for {perm_code}"},
            )
            RolePermission.objects.get_or_create(role=role, permission=perm)
    return roles_by_code


def _extract_client_meta(request) -> tuple[str | None, str]:
    if request is None:
        return None, ""
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    ip = forwarded_for.split(",")[0].strip() if forwarded_for else request.META.get("REMOTE_ADDR")
    ua = (request.META.get("HTTP_USER_AGENT") or "")[:300]
    return ip, ua


def issue_tokens_for_user(user: User, request=None) -> dict[str, str]:
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role.code if user.role else None
    jti = str(refresh["jti"])
    exp_ts = refresh["exp"]
    expires_at = datetime.fromtimestamp(exp_ts, tz=UTC)
    ip, ua = _extract_client_meta(request)

    UserSession.objects.create(
        user=user,
        refresh_jti=jti,
        ip_address=ip,
        user_agent=ua,
        expires_at=expires_at,
    )
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "session_jti": jti,
    }


@transaction.atomic
def register_user(
    *,
    email: str,
    password: str,
    full_name: str,
    phone: str = "",
    role_code: str = RoleCode.RESTAURANT_OWNER,
    job_title: str = "",
    request=None,
) -> tuple[User, dict[str, str]]:
    normalized_email = email.strip().lower()
    if User.objects.filter(email=normalized_email).exists():
        raise ValidationError({"email": ["An account with this email already exists."]})

    if role_code not in SELF_REGISTRATION_ROLES:
        raise ValidationError({"role_code": ["Selected role is not permitted for self-registration."]})

    ensure_default_roles()
    role = Role.objects.get(code=role_code)

    user = User.objects.create_user(
        email=normalized_email,
        password=password,
        full_name=full_name.strip(),
        phone=phone.strip(),
        role=role,
        job_title=job_title.strip(),
        last_login_at=timezone.now(),
    )

    ip, ua = _extract_client_meta(request)
    LoginActivity.objects.create(
        user=user,
        email_attempted=normalized_email,
        ip_address=ip,
        user_agent=ua,
        success=True,
        failure_reason="",
    )
    tokens = issue_tokens_for_user(user, request=request)
    return user, tokens


def authenticate_and_issue_tokens(*, email: str, password: str, request=None) -> tuple[User, dict[str, str]]:
    normalized_email = email.strip().lower()
    ip, ua = _extract_client_meta(request)

    existing_user = User.objects.select_related("role").filter(email=normalized_email).first()
    if existing_user and not existing_user.is_active:
        LoginActivity.objects.create(
            user=existing_user,
            email_attempted=normalized_email,
            ip_address=ip,
            user_agent=ua,
            success=False,
            failure_reason="Account disabled",
        )
        raise AuthenticationFailed("This account is disabled.")

    user = authenticate(request=request, username=normalized_email, password=password)
    if user is None:
        LoginActivity.objects.create(
            user=existing_user,
            email_attempted=normalized_email,
            ip_address=ip,
            user_agent=ua,
            success=False,
            failure_reason="Invalid credentials",
        )
        raise AuthenticationFailed("Invalid email or password.")

    user.last_login_at = timezone.now()
    user.save(update_fields=["last_login_at", "updated_at"])

    LoginActivity.objects.create(
        user=user,
        email_attempted=normalized_email,
        ip_address=ip,
        user_agent=ua,
        success=True,
        failure_reason="",
    )
    tokens = issue_tokens_for_user(user, request=request)
    return user, tokens


@transaction.atomic
def revoke_session(*, user: User, refresh_token_str: str | None = None, session_id=None) -> None:
    if refresh_token_str:
        try:
            token = RefreshToken(refresh_token_str)
            jti = str(token["jti"])
            token.blacklist()
            UserSession.objects.filter(user=user, refresh_jti=jti, revoked_at__isnull=True).update(
                revoked_at=timezone.now()
            )
        except Exception as exc:
            raise ValidationError({"refresh": ["Invalid or expired refresh token."]}) from exc
        return

    if session_id:
        session = UserSession.objects.filter(id=session_id, user=user).first()
        if not session:
            raise ValidationError({"session_id": ["Session not found."]})
        if session.revoked_at is None:
            session.revoked_at = timezone.now()
            session.save(update_fields=["revoked_at"])


def _hash_reset_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def request_password_reset(*, email: str) -> str | None:
    normalized_email = email.strip().lower()
    user = User.objects.filter(email=normalized_email, is_active=True).first()
    if not user:
        return None
    raw_token = secrets.token_urlsafe(32)
    PasswordResetToken.objects.create(
        user=user,
        token_hash=_hash_reset_token(raw_token),
        expires_at=PasswordResetToken.default_expiry(),
    )
    return raw_token


@transaction.atomic
def confirm_password_reset(*, raw_token: str, new_password: str) -> User:
    token_obj = (
        PasswordResetToken.objects.select_related("user")
        .filter(token_hash=_hash_reset_token(raw_token))
        .first()
    )
    if not token_obj or not token_obj.is_valid:
        raise ValidationError({"token": ["Password reset token is invalid or has expired."]})

    user = token_obj.user
    user.set_password(new_password)
    user.save(update_fields=["password", "updated_at"])
    token_obj.used_at = timezone.now()
    token_obj.save(update_fields=["used_at"])
    UserSession.objects.filter(user=user, revoked_at__isnull=True).update(revoked_at=timezone.now())
    return user
