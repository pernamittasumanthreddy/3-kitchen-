from django.core.management.base import BaseCommand

from apps.accounts.models import Role, User
from apps.accounts.services import ensure_default_roles
from common.permissions import RoleCode


class Command(BaseCommand):
    help = "Seed system RBAC roles, permissions, and optional demo accounts."

    def add_arguments(self, parser):
        parser.add_argument(
            "--demo-users",
            action="store_true",
            help="Create local development accounts for each primary role.",
        )

    def handle(self, *args, **options):
        roles = ensure_default_roles()
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(roles)} system roles and permissions."))

        if options["demo_users"]:
            demo_accounts = [
                (
                    "admin@kitchenmind.local",
                    "KitchenMind#2026",
                    "Aarav Mehta",
                    RoleCode.SUPER_ADMIN,
                    "Platform Admin",
                    True,
                ),
                (
                    "owner@kitchenmind.local",
                    "KitchenMind#2026",
                    "Elena Rostova",
                    RoleCode.RESTAURANT_OWNER,
                    "Group Owner",
                    False,
                ),
                (
                    "chef@kitchenmind.local",
                    "KitchenMind#2026",
                    "Marcus Vance",
                    RoleCode.HEAD_CHEF,
                    "Executive Head Chef",
                    False,
                ),
                (
                    "inventory@kitchenmind.local",
                    "KitchenMind#2026",
                    "Priya Nair",
                    RoleCode.INVENTORY_MANAGER,
                    "Inventory Lead",
                    False,
                ),
            ]
            created_count = 0
            for email, password, full_name, role_code, title, is_staff in demo_accounts:
                if not User.objects.filter(email=email).exists():
                    User.objects.create_user(
                        email=email,
                        password=password,
                        full_name=full_name,
                        role=Role.objects.get(code=role_code),
                        job_title=title,
                        is_staff=is_staff,
                        is_superuser=(role_code == RoleCode.SUPER_ADMIN),
                    )
                    created_count += 1
            self.stdout.write(self.style.SUCCESS(f"Created {created_count} local dev demo accounts."))
