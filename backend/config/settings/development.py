from .base import *  # noqa: F403
from .base import build_database_config

DEBUG = True
DATABASES = {"default": build_database_config(default_engine="sqlite")}
