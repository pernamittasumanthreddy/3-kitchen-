import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ChefHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { useAppDispatch, useAppSelector } from "../store";
import { signOut } from "../store/authSlice";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Operations Home", icon: LayoutDashboard },
  { to: "/admin", label: "Admin & RBAC", icon: ShieldCheck, adminOnly: true },
  { to: "/settings", label: "Account & Security", icon: Settings },
];

export function AppLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const isAdmin =
    user?.role_code === "SUPER_ADMIN" || user?.role_code === "RESTAURANT_OWNER";

  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  async function handleLogout() {
    await dispatch(signOut());
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-linen text-espresso lg:flex">
      {/* Dark Charcoal-Olive Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-obsidian bg-obsidian text-linen lg:flex lg:flex-col">
        <div className="border-b border-linen/10 px-5 py-5">
          <BrandMark theme="dark" />
        </div>

        <div className="px-4 py-4">
          <div className="rounded-xl border border-linen/10 bg-charcoal px-3.5 py-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ochre">
              <ChefHat className="h-3.5 w-3.5" />
              Active Workspace
            </div>
            <p className="mt-1 text-sm font-medium text-linen">
              {user?.role_name ?? "Kitchen Team"}
            </p>
            <p className="truncate font-mono text-[11px] text-linen/65">{user?.email}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sage text-linen"
                      : "text-linen/70 hover:bg-charcoal hover:text-linen"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-linen/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-terracotta hover:bg-charcoal transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-linen/10 bg-obsidian px-4 py-3 text-linen lg:hidden">
        <BrandMark theme="dark" />
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-linen/20 p-2 text-linen"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-linen/10 bg-obsidian px-4 py-3 text-linen lg:hidden">
          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-sage text-linen" : "text-linen/75"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-terracotta"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <header className="border-b border-stoneborder bg-white/90 px-6 py-5 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-espresso">{title}</h1>
              {subtitle && <p className="mt-0.5 text-sm text-oliveink">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-sage/30 bg-sage-soft px-3.5 py-1 font-mono text-xs font-medium text-sage-dark">
                {user?.role_code ?? "AUTHENTICATED"}
              </span>
            </div>
          </div>
        </header>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-6xl px-6 py-6"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
