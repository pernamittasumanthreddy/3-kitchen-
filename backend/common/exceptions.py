from rest_framework.response import Response
from rest_framework.views import exception_handler


def _extract_first_error(detail) -> str | None:
    if isinstance(detail, str):
        return detail
    if isinstance(detail, list) and detail:
        return _extract_first_error(detail[0])
    if isinstance(detail, dict):
        if "detail" in detail:
            return _extract_first_error(detail["detail"])
        for key, value in detail.items():
            extracted = _extract_first_error(value)
            if extracted:
                if key == "non_field_errors":
                    return extracted
                return f"{key.replace('_', ' ').capitalize()}: {extracted}"
    return None


def custom_exception_handler(exc, context):
    """Normalize DRF error responses into a predictable JSON envelope."""
    response = exception_handler(exc, context)
    if response is None:
        return response

    detail = response.data
    message = _extract_first_error(detail) or "Request failed."

    return Response(
        {
            "error": {
                "status_code": response.status_code,
                "message": message,
                "details": detail,
            }
        },
        status=response.status_code,
        headers=response.headers,
    )
