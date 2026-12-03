from django.db import connection
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheckView(APIView):
    """Verify API availability and live database connectivity."""

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        db_connected = False
        db_engine = connection.settings_dict.get("ENGINE", "unknown")
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                db_connected = cursor.fetchone() == (1,)
        except Exception:
            db_connected = False

        status_code = 200 if db_connected else 503
        return Response(
            {
                "status": "ok" if db_connected else "degraded",
                "service": "kitchenmind-api",
                "version": "0.1.0",
                "database": {
                    "engine": db_engine.rsplit(".", 1)[-1],
                    "connected": db_connected,
                },
                "active_modules": ["accounts"],
            },
            status=status_code,
        )
