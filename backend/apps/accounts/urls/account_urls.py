from django.urls import path

from apps.accounts.views import (
    AdminUserDetailView,
    AdminUserListCreateView,
    ChangePasswordView,
    LoginActivityListView,
    ProfileView,
    RoleListView,
    SessionListView,
    SessionRevokeView,
)

urlpatterns = [
    path("profile/", ProfileView.as_view(), name="account-profile"),
    path("change-password/", ChangePasswordView.as_view(), name="account-change-password"),
    path("sessions/", SessionListView.as_view(), name="account-sessions"),
    path("sessions/<uuid:session_id>/revoke/", SessionRevokeView.as_view(), name="account-session-revoke"),
    path("login-activity/", LoginActivityListView.as_view(), name="account-login-activity"),
    path("roles/", RoleListView.as_view(), name="account-roles"),
    path("users/", AdminUserListCreateView.as_view(), name="account-users"),
    path("users/<uuid:user_id>/", AdminUserDetailView.as_view(), name="account-user-detail"),
]
