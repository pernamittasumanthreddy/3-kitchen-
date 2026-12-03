import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, CheckCircle2, Lock, Server, Settings, ShieldCheck } from "lucide-react";

import { AppLayout } from "../layouts/AppLayout";
import { authService } from "../services/authService";
import { useAppSelector } from "../store";
import type { HealthStatus, LoginActivityRecord } from "../types/auth";

const ROADMAP_MODULES = [
  { phase: "Phase 1", name: "Authentication, Sessions & 8-Role RBAC", status: "Active" },
  { phase: "Phase 2", name: "Restaurants, Branches, Menu & Recipes", status: "Scheduled" },
  { phase: "Phase 3", name: "Inventory, Batches & Expiry Intelligence", status: "Scheduled" },
  { phase: "Phase 4", name: "ML Demand Forecasting & Waste Prediction", status: "Scheduled" },
  { phase: "Phase 5", name: "Smart Prep Planner & Kitchen Display", status: "Scheduled" },
  { phase: "Phase 6", name: "Procurement, Suppliers & Recipe Costing", status: "Scheduled" },
];

export function RestaurantDashboardPage() {
  const { user } = useAppSelector((s) => s.auth);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [activity, setActivity] = useState<LoginActivityRecord[]>([]);

  useEffect(() => {
    authService.getHealth().then(setHealth).catch(() => null);
    authService.listLoginActivity().then(setActivity).catch(() => null);
  }, []);

  const isAdmin =
    user?.role_code === "SUPER_ADMIN" || user?.role_code === "RESTAURANT_OWNER";

  return (
    <AppLayout
      title={`Welcome, ${user?.full_name ?? "Team Member"}`}
      subtitle="Live account session status, verified permissions, and module rollout ledger."
    >
      {/* Top Real-Data Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stoneborder bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-oliveink">
            <span>Assigned Role</span>
            <ShieldCheck className="h-4 w-4 text-sage" />
          </div>
          <p className="mt-2 font-editorial text-xl font-semibold text-espresso">
            {user?.role_name ?? "—"}
          </p>
          <p className="mt-1 font-mono text-xs text-oliveink">
            {user?.permissions?.length ?? 0} active permission scopes
          </p>
        </div>

        <div className="rounded-xl border border-stoneborder bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-oliveink">
            <span>API & Database</span>
            <Server className="h-4 w-4 text-terracotta" />
          </div>
          <p className="mt-2 font-editorial text-xl font-semibold text-espresso">
            {health?.database?.connected ? "Connected" : "Checking..."}
          </p>
          <p className="mt-1 font-mono text-xs text-oliveink">
            Engine: {health?.database?.engine ?? "—"} · v{health?.version ?? "0.1.0"}
          </p>
        </div>

        <div className="rounded-xl border border-stoneborder bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-oliveink">
            <span>Recorded Sign-Ins</span>
            <Activity className="h-4 w-4 text-ochre" />
          </div>
          <p className="mt-2 font-editorial text-xl font-semibold text-espresso tabular-nums">
            {activity.length}
          </p>
          <p className="mt-1 text-xs text-oliveink">
            Verified entries from `login_activities`
          </p>
        </div>
      </div>

      {/* Main Split Panels */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Active Permissions & Quick Actions */}
        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card lg:col-span-5">
          <h2 className="font-editorial text-lg font-semibold text-espresso">
            Authorized Scopes
          </h2>
          <p className="mt-1 text-xs text-oliveink">
            Enforced server-side by DRF RBAC permissions for your current role.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(user?.permissions ?? []).map((perm) => (
              <span
                key={perm}
                className="rounded-md border border-stoneborder bg-sandstone px-2.5 py-1 font-mono text-xs text-espresso"
              >
                {perm}
              </span>
            ))}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-stoneborder pt-5">
            <Link
              to="/settings"
              className="flex items-center justify-between rounded-lg border border-stoneborder bg-linen px-4 py-2.5 text-sm font-medium text-espresso hover:bg-sandstone transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Settings className="h-4 w-4 text-sage" />
                Manage Profile & Active Sessions
              </span>
              <span className="text-xs text-oliveink">Open →</span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center justify-between rounded-lg border border-sage/30 bg-sage-soft px-4 py-2.5 text-sm font-medium text-sage-dark hover:bg-sage/15 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Open Admin & User Management
                </span>
                <span className="text-xs">Open →</span>
              </Link>
            )}
          </div>
        </section>

        {/* Right: Honest Module Rollout Status */}
        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card lg:col-span-7">
          <h2 className="font-editorial text-lg font-semibold text-espresso">
            Platform Rollout Status
          </h2>
          <p className="mt-1 text-xs text-oliveink">
            Only live, tested modules are marked active; upcoming phases are scheduled sequentially.
          </p>
          <div className="mt-4 divide-y divide-stoneborder">
            {ROADMAP_MODULES.map((item) => {
              const active = item.status === "Active";
              return (
                <div key={item.phase} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <span className="font-mono text-xs font-semibold text-terracotta">
                      {item.phase}
                    </span>
                    <p className="font-medium text-espresso">{item.name}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      active
                        ? "bg-sage-soft text-sage-dark"
                        : "bg-sandstone text-oliveink"
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
