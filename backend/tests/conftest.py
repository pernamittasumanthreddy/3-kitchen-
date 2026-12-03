import pytest
from rest_framework.test import APIClient

from apps.accounts.services import ensure_default_roles


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def seeded_roles(db):
    return ensure_default_roles()
