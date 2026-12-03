import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  Clock,
  Leaf,
  PackageCheck,
  Shield,
} from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { authService } from "../services/authService";
import { useAppSelector } from "../store";
import type { HealthStatus } from "../types/auth";

const CAPABILITIES = [
  {
    title: "Time-Aware Demand Forecasting",
    detail:
      "Chronological training across sales, day-of-week, holidays, and branch traffic without future-data leakage.",
    tag: "Forecasting",
    icon: BarChart3,
  },
  {
    title: "Batch Freshness & FEFO Control",
    detail:
      "Track batch expiry dates alongside chilled/ambient storage logs to guide first-expiry-first-out prep.",
    tag: "Freshness",
    icon: Leaf,
  },
  {
    title: "Smart Kitchen Prep Planner",
    detail:
      "Translate dish forecasts directly into station-level prep quantities, workload scores, and shortage alerts.",
    tag: "Preparation",
    icon: ChefHat,
  },
  {
    title: "Procurement & Supplier Scoring",
    detail:
      "Recommend reorder quantities from forecasted usage, safety stock, lead times, and verified supplier delays.",
    tag: "Purchasing",
    icon: PackageCheck,
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    let active = true;
    authService
      .getHealth()
      .then((res) => {
        if (active) setHealth(res);
      })
      .catch(() => {
        if (active) setHealthError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-linen text-espresso">
      {/* Editorial Top Navigation */}
      <header className="border-b border-stoneborder bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <BrandMark />
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-stoneborder bg-white px-4 py-2 text-sm font-medium text-espresso hover:bg-sandstone transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-sage px-4 py-2 text-sm font-medium text-white hover:bg-sage-dark transition-colors"
                >
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-stoneborder bg-sandstone px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-oliveink">
              <span className="h-2 w-2 rounded-full bg-sage" />
              Predictive Kitchen & Ingredient Intelligence
            </div>
            <h1 className="font-editorial mt-5 text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
              Run every prep shift on live stock, real recipes, and honest forecasts.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-oliveink sm:text-lg">
              KitchenMind brings together multi-branch inventory ledgers, batch freshness tracking,
              machine-learning demand forecasts, and kitchen workflow planning in one calm,
              auditable operations platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 rounded-lg bg-terracotta px-5 py-3 text-sm font-semibold text-white hover:bg-terracotta-dark transition-colors"
              >
                {isAuthenticated ? "Go to Operations Home" : "Set Up Restaurant Workspace"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-stoneborder bg-white px-5 py-3 text-sm font-semibold text-espresso hover:bg-sandstone transition-colors"
              >
                Staff Sign In
              </Link>
            </div>
          </div>

          {/* Right Operational Readiness Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-stoneborder bg-white p-6 shadow-card">
              <div className="flex items-center justify-between border-b border-stoneborder pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-oliveink">
                    Platform Status
                  </p>
                  <p className="font-editorial mt-0.5 text-lg font-semibold text-espresso">
                    Live Backend Telemetry
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    health?.status === "ok"
                      ? "bg-sage-soft text-sage-dark"
                      : healthError
                        ? "bg-rust-soft text-rust"
                        : "bg-ochre-soft text-ochre"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {health?.status === "ok"
                    ? "API Online"
                    : healthError
                      ? "API Offline"
                      : "Checking..."}
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between py-1">
                  <dt className="text-oliveink">Service Version</dt>
                  <dd className="font-mono font-medium text-espresso">
                    {health?.version ?? "0.1.0"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1">
                  <dt className="text-oliveink">Database Engine</dt>
                  <dd className="font-mono font-medium text-espresso">
                    {health?.database?.engine ?? "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1">
                  <dt className="text-oliveink">Active Modules</dt>
                  <dd className="font-mono font-medium text-sage-dark">
                    {health?.active_modules?.join(", ") ?? "accounts"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1">
                  <dt className="text-oliveink">RBAC Roles Configured</dt>
                  <dd className="font-mono font-medium text-espresso">8 System Roles</dd>
                </div>
              </dl>

              <div className="mt-5 rounded-xl border border-stoneborder bg-sandstone/70 p-3.5 text-xs leading-relaxed text-oliveink">
                <div className="flex items-center gap-2 font-semibold text-espresso">
                  <Shield className="h-4 w-4 text-sage" />
                  Phase 1 Foundation Active
                </div>
                <p className="mt-1">
                  JWT rotation, session revocation, login audit logs, and 8-role RBAC are live and
                  backed by automated integration tests.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillar Grid */}
      <section className="border-t border-stoneborder bg-white py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              Platform Architecture
            </p>
            <h2 className="font-editorial mt-2 text-2xl font-semibold text-espresso sm:text-3xl">
              Built for working kitchens, inventory rooms, and finance teams.
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.title}
                  className="rounded-xl border border-stoneborder bg-linen/70 p-6 transition-colors hover:bg-sandstone/60"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-stoneborder bg-white text-sage">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-md bg-sandstone px-2.5 py-1 text-xs font-medium text-oliveink">
                      {cap.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-espresso">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-oliveink">{cap.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-stoneborder bg-linen py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-oliveink">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-sage" />
            KitchenMind — Self-Hosted Restaurant Intelligence Platform
          </span>
          <span>Django + DRF · React + TypeScript · PostgreSQL · Scikit-Learn / XGBoost</span>
        </div>
      </footer>
    </div>
  );
}
