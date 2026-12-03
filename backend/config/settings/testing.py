from .base import *  # noqa: F403
from .base import build_database_config

DEBUG = False
DATABASES = {"default": build_database_config(default_engine="sqlite")}

if DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3":
    DATABASES["default"]["NAME"] = ":memory:"

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]
