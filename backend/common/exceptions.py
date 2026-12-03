from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Normalize DRF error responses into a predictable JSON envelope."""
    response = exception_handler(exc, context)
    if response is None:
        return response

    detail = response.data
    message = "Request failed."
    if isinstance(detail, dict) and "detail" in detail:
        message = str(detail["detail"])
    elif isinstance(detail, list) and detail:
        message = str(detail[0])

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
