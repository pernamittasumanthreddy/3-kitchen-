import pytest


@pytest.mark.django_db
def test_health_endpoint_reports_database_status(api_client):
    response = api_client.get("/api/v1/health/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["service"] == "kitchenmind-api"
    assert payload["database"]["connected"] is True
    assert "accounts" in payload["active_modules"]
