from .base import *  # noqa: F403
from .base import build_database_config

DEBUG = False
DATABASES = {"default": build_database_config(default_engine="postgresql")}
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
