import pytest

from apps.accounts.models import LoginActivity, Role, User, UserSession
from apps.accounts.services import request_password_reset
from common.permissions import RoleCode


@pytest.mark.django_db
def test_user_registration_and_duplicate_rejection(api_client, seeded_roles):
    payload = {
        "email": "chef.elena@kitchenmind.test",
        "full_name": "Elena Rostova",
        "password": "StrongPassword#99",
        "confirm_password": "StrongPassword#99",
        "role_code": RoleCode.RESTAURANT_OWNER,
    }
    resp = api_client.post("/api/v1/auth/register/", payload, format="json")
    assert resp.status_code == 201
    data = resp.json()
    assert data["user"]["email"] == "chef.elena@kitchenmind.test"
    assert data["user"]["role_code"] == RoleCode.RESTAURANT_OWNER
    assert "access" in data["tokens"]
    assert "refresh" in data["tokens"]

    dup = api_client.post("/api/v1/auth/register/", payload, format="json")
    assert dup.status_code == 400


@pytest.mark.django_db
def test_cannot_self_register_as_super_admin(api_client, seeded_roles):
    payload = {
        "email": "attacker@kitchenmind.test",
        "full_name": "Unauthorized Escalator",
        "password": "StrongPassword#99",
        "confirm_password": "StrongPassword#99",
        "role_code": RoleCode.SUPER_ADMIN,
    }
    resp = api_client.post("/api/v1/auth/register/", payload, format="json")
    assert resp.status_code == 400


@pytest.mark.django_db
def test_login_records_activity_and_logout_revokes_session(api_client, seeded_roles):
    user = User.objects.create_user(
        email="manager@kitchenmind.test",
        password="StrongPassword#99",
        full_name="Branch Manager",
        role=Role.objects.get(code=RoleCode.RESTAURANT_MANAGER),
    )

    bad_login = api_client.post(
        "/api/v1/auth/login/",
        {"email": user.email, "password": "WrongPassword!"},
        format="json",
    )
    assert bad_login.status_code == 401
    assert LoginActivity.objects.filter(email_attempted=user.email, success=False).count() == 1

    good_login = api_client.post(
        "/api/v1/auth/login/",
        {"email": user.email, "password": "StrongPassword#99"},
        format="json",
    )
    assert good_login.status_code == 200
    tokens = good_login.json()["tokens"]
    assert LoginActivity.objects.filter(user=user, success=True).count() == 1
    assert UserSession.objects.filter(user=user, revoked_at__isnull=True).count() == 1

    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
    logout_resp = api_client.post(
        "/api/v1/auth/logout/",
        {"refresh": tokens["refresh"]},
        format="json",
    )
    assert logout_resp.status_code == 200
    assert UserSession.objects.filter(user=user, revoked_at__isnull=True).count() == 0


@pytest.mark.django_db
def test_password_reset_flow_and_profile_update(api_client, seeded_roles):
    user = User.objects.create_user(
        email="headchef@kitchenmind.test",
        password="InitialPassword#11",
        full_name="Head Chef",
        role=Role.objects.get(code=RoleCode.HEAD_CHEF),
    )

    req_resp = api_client.post(
        "/api/v1/auth/password-reset/request/",
        {"email": user.email},
        format="json",
    )
    assert req_resp.status_code == 200
    assert "token" not in req_resp.json()

    raw_token = request_password_reset(email=user.email)
    assert raw_token is not None

    confirm_resp = api_client.post(
        "/api/v1/auth/password-reset/confirm/",
        {
            "token": raw_token,
            "new_password": "UpdatedPassword#22",
            "confirm_password": "UpdatedPassword#22",
        },
        format="json",
    )
    assert confirm_resp.status_code == 200

    login_resp = api_client.post(
        "/api/v1/auth/login/",
        {"email": user.email, "password": "UpdatedPassword#22"},
        format="json",
    )
    assert login_resp.status_code == 200
    access = login_resp.json()["tokens"]["access"]

    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    profile_patch = api_client.patch(
        "/api/v1/accounts/profile/",
        {"full_name": "Executive Chef Vance", "job_title": "Sous & Prep Lead"},
        format="json",
    )
    assert profile_patch.status_code == 200
    assert profile_patch.json()["full_name"] == "Executive Chef Vance"


@pytest.mark.django_db
def test_rbac_blocks_non_admin_from_user_management(api_client, seeded_roles):
    staff = User.objects.create_user(
        email="linecook@kitchenmind.test",
        password="StrongPassword#99",
        full_name="Line Cook",
        role=Role.objects.get(code=RoleCode.KITCHEN_STAFF),
    )
    owner = User.objects.create_user(
        email="owner@kitchenmind.test",
        password="StrongPassword#99",
        full_name="Owner",
        role=Role.objects.get(code=RoleCode.RESTAURANT_OWNER),
    )

    staff_login = api_client.post(
        "/api/v1/auth/login/",
        {"email": staff.email, "password": "StrongPassword#99"},
        format="json",
    ).json()
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_login['tokens']['access']}")
    forbidden = api_client.get("/api/v1/accounts/users/")
    assert forbidden.status_code == 403

    owner_login = api_client.post(
        "/api/v1/auth/login/",
        {"email": owner.email, "password": "StrongPassword#99"},
        format="json",
    ).json()
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {owner_login['tokens']['access']}")
    allowed = api_client.get("/api/v1/accounts/users/")
    assert allowed.status_code == 200
    assert len(allowed.json()) == 2
