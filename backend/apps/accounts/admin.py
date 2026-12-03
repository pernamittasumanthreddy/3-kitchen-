from django.contrib import admin

from .models import LoginActivity, Permission, Role, RolePermission, User, UserSession

admin.site.register(Role)
admin.site.register(Permission)
admin.site.register(RolePermission)
admin.site.register(User)
admin.site.register(UserSession)
admin.site.register(LoginActivity)
