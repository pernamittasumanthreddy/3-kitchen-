from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.permissions import IsAdminOrOwner, RoleCode, get_user_role_code

from .models import LoginActivity, Role, User, UserSession
from .serializers import (
    AdminUserCreateSerializer,
    AdminUserUpdateSerializer,
    ChangePasswordSerializer,
    LoginActivitySerializer,
    LoginSerializer,
    LogoutSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    RoleSerializer,
    UserSessionSerializer,
    UserSummarySerializer,
)
from .services import (
    authenticate_and_issue_tokens,
    confirm_password_reset,
    ensure_default_roles,
    register_user,
    request_password_reset,
    revoke_session,
)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user, tokens = register_user(
            email=data["email"],
            password=data["password"],
            full_name=data["full_name"],
            phone=data.get("phone", ""),
            job_title=data.get("job_title", ""),
            role_code=data.get("role_code", RoleCode.RESTAURANT_OWNER),
            request=request,
        )
        return Response(
            {
                "user": UserSummarySerializer(user).data,
                "tokens": {"access": tokens["access"], "refresh": tokens["refresh"]},
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get_authenticate_header(self, request):
        return 'Bearer realm="api"'

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        user, tokens = authenticate_and_issue_tokens(
            email=data["email"],
            password=data["password"],
            request=request,
        )
        return Response(
            {
                "user": UserSummarySerializer(user).data,
                "tokens": {"access": tokens["access"], "refresh": tokens["refresh"]},
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        refresh_token = serializer.validated_data.get("refresh")
        if refresh_token:
            revoke_session(user=request.user, refresh_token_str=refresh_token)
        return Response({"detail": "Logged out successfully."}, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request_password_reset(email=serializer.validated_data["email"])
        return Response(
            {"detail": "If an active account matches that email, password reset instructions have been generated."},
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        confirm_password_reset(raw_token=data["token"], new_password=data["new_password"])
        return Response({"detail": "Password has been reset successfully."}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSummarySerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSummarySerializer(request.user).data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if not request.user.check_password(data["current_password"]):
            raise ValidationError({"current_password": ["Current password is incorrect."]})
        request.user.set_password(data["new_password"])
        request.user.save(update_fields=["password", "updated_at"])
        return Response({"detail": "Password updated successfully."})


class SessionListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSessionSerializer

    def get_queryset(self):
        return UserSession.objects.filter(user=self.request.user)


class SessionRevokeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        revoke_session(user=request.user, session_id=session_id)
        return Response({"detail": "Session revoked."})


class LoginActivityListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = LoginActivitySerializer

    def get_queryset(self):
        role_code = get_user_role_code(self.request.user)
        if role_code in {RoleCode.SUPER_ADMIN, RoleCode.RESTAURANT_OWNER}:
            return LoginActivity.objects.select_related("user").all()
        return LoginActivity.objects.select_related("user").filter(user=self.request.user)


class RoleListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = RoleSerializer
    pagination_class = None

    def get_queryset(self):
        ensure_default_roles()
        return Role.objects.prefetch_related("role_permissions__permission").all()


class AdminUserListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def get(self, request):
        qs = User.objects.select_related("role").all()
        role_filter = request.query_params.get("role")
        if role_filter:
            qs = qs.filter(role__code=role_filter)
        if get_user_role_code(request.user) != RoleCode.SUPER_ADMIN:
            qs = qs.exclude(role__code=RoleCode.SUPER_ADMIN)
        return Response(UserSummarySerializer(qs, many=True).data)

    def post(self, request):
        serializer = AdminUserCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        actor_role = get_user_role_code(request.user)
        if data["role_code"] == RoleCode.SUPER_ADMIN and actor_role != RoleCode.SUPER_ADMIN:
            raise PermissionDenied("Only a Super Administrator can create another Super Administrator.")

        normalized_email = data["email"].strip().lower()
        if User.objects.filter(email=normalized_email).exists():
            raise ValidationError({"email": ["An account with this email already exists."]})

        ensure_default_roles()
        role = Role.objects.get(code=data["role_code"])
        user = User.objects.create_user(
            email=normalized_email,
            password=data["password"],
            full_name=data["full_name"].strip(),
            phone=data.get("phone", ""),
            job_title=data.get("job_title", ""),
            role=role,
            is_staff=(data["role_code"] == RoleCode.SUPER_ADMIN),
        )
        return Response(UserSummarySerializer(user).data, status=status.HTTP_201_CREATED)


class AdminUserDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def patch(self, request, user_id):
        target = User.objects.select_related("role").filter(id=user_id).first()
        if not target:
            raise ValidationError({"user_id": ["User not found."]})

        actor_role = get_user_role_code(request.user)
        if target.role and target.role.code == RoleCode.SUPER_ADMIN and actor_role != RoleCode.SUPER_ADMIN:
            raise PermissionDenied("Cannot modify a Super Administrator account.")

        serializer = AdminUserUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if "role_code" in data:
            if data["role_code"] == RoleCode.SUPER_ADMIN and actor_role != RoleCode.SUPER_ADMIN:
                raise PermissionDenied("Only a Super Administrator can assign SUPER_ADMIN.")
            ensure_default_roles()
            target.role = Role.objects.get(code=data["role_code"])

        for field in ("full_name", "phone", "job_title", "is_active"):
            if field in data:
                setattr(target, field, data[field])

        target.save()
        return Response(UserSummarySerializer(target).data)
