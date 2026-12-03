from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from common.permissions import RoleCode

from .models import LoginActivity, Role, User, UserSession


class RoleSerializer(serializers.ModelSerializer):
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = Role
        fields = ["id", "code", "name", "description", "is_system", "permissions"]

    def get_permissions(self, obj: Role) -> list[str]:
        return list(obj.role_permissions.select_related("permission").values_list("permission__code", flat=True))


class UserSummarySerializer(serializers.ModelSerializer):
    role_code = serializers.CharField(source="role.code", read_only=True)
    role_name = serializers.CharField(source="role.name", read_only=True)
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "phone",
            "job_title",
            "role_code",
            "role_name",
            "permissions",
            "default_restaurant_id",
            "default_branch_id",
            "is_active",
            "mfa_enabled",
            "last_login_at",
            "created_at",
        ]
        read_only_fields = ["id", "email", "last_login_at", "created_at"]

    def get_permissions(self, obj: User) -> list[str]:
        if not obj.role:
            return []
        return list(obj.role.role_permissions.select_related("permission").values_list("permission__code", flat=True))


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(min_length=2, max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True, default="")
    job_title = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    role_code = serializers.ChoiceField(
        choices=[(r.value, r.value) for r in RoleCode if r != RoleCode.SUPER_ADMIN],
        default=RoleCode.RESTAURANT_OWNER,
        required=False,
    )

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": ["Passwords do not match."]})
        validate_password(attrs["password"])
        return attrs


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=True)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": ["Passwords do not match."]})
        validate_password(attrs["new_password"])
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": ["Passwords do not match."]})
        validate_password(attrs["new_password"])
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["full_name", "phone", "job_title", "mfa_enabled"]


class AdminUserCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(min_length=2, max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True, default="")
    job_title = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    role_code = serializers.ChoiceField(choices=[(r.value, r.value) for r in RoleCode])

    def validate_password(self, value):
        validate_password(value)
        return value


class AdminUserUpdateSerializer(serializers.Serializer):
    full_name = serializers.CharField(min_length=2, max_length=150, required=False)
    phone = serializers.CharField(max_length=32, required=False, allow_blank=True)
    job_title = serializers.CharField(max_length=80, required=False, allow_blank=True)
    role_code = serializers.ChoiceField(choices=[(r.value, r.value) for r in RoleCode], required=False)
    is_active = serializers.BooleanField(required=False)


class UserSessionSerializer(serializers.ModelSerializer):
    is_active = serializers.BooleanField(source="is_active_session", read_only=True)

    class Meta:
        model = UserSession
        fields = ["id", "ip_address", "user_agent", "expires_at", "revoked_at", "is_active", "created_at"]


class LoginActivitySerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True, default=None)

    class Meta:
        model = LoginActivity
        fields = [
            "id",
            "user_email",
            "email_attempted",
            "ip_address",
            "user_agent",
            "success",
            "failure_reason",
            "created_at",
        ]
