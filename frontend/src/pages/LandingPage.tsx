import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  Clock,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { authService } from "../services/authService";
import { useAppSelector } from "../store";
import type { HealthStatus } from "../types/auth";

const CAPABILITIES = [
  {
    title: "Time-Aware Demand Forecasting",
    detail:
      "Chronological training across historical POS sales, day-of-week patterns, holidays, and branch traffic without future-data leakage.",
    tag: "Forecasting",
    accent: "bg-sage",
    icon: BarChart3,
  },
  {
    title: "Batch Freshness & FEFO Control",
    detail:
      "Track batch expiry dates alongside chilled and ambient storage logs to drive first-expiry-first-out kitchen prep.",
    tag: "Freshness",
    accent: "bg-terracotta",
    icon: Leaf,
  },
  {
    title: "Smart Kitchen Prep Planner",
    detail:
      "Translate dish forecasts directly into station-level prep quantities, workload scores, and early shortage warnings.",
    tag: "Preparation",
    accent: "bg-ochre",
    icon: ChefHat,
  },
  {
    title: "Procurement & Supplier Scoring",
    detail:
      "Recommend reorder quantities using predicted usage, safety stock, lead times, and verified supplier delivery performance.",
    tag: "Purchasing",
    accent: "bg-espresso",
    icon: PackageCheck,
  },
];

const ROLE_HIGHLIGHTS = [
  { role: "Restaurant Owner", scope: "Multi-branch KPIs, margins & approvals" },
  { role: "Restaurant Manager", scope: "Daily service, shifts & demand forecasts" },
  { role: "Head Chef", scope: "Recipes, prep schedules & waste tracking" },
  { role: "Inventory Manager", scope: "Batch stock, FEFO & expiry risk alerts" },
  { role: "Purchase Manager", scope: "PO workflows, reorder points & suppliers" },
  { role: "Kitchen Staff", scope: "Station tasks & live KDS status updates" },
  { role: "Operations Analyst", scope: "ML accuracy, waste trends & exports" },
  { role: "Super Administrator", scope: "RBAC governance, audit logs & health" },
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
      {/* Dark Translucent Top Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-linen/10 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <BrandMark theme="dark" />

          <nav className="hidden items-center gap-7 text-xs font-medium uppercase tracking-[0.18em] text-linen/80 md:flex">
            <a href="#workflow" className="hover:text-linen transition-colors">
              Workflow
            </a>
            <a href="#modules" className="hover:text-linen transition-colors">
              Modules
            </a>
            <a href="#roles" className="hover:text-linen transition-colors">
              Roles
            </a>
            <a href="#status" className="hover:text-linen transition-colors">
              Telemetry
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 border border-sage/60 bg-sage px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-linen hover:bg-sage-dark transition-colors"
              >
                Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-linen/85 hover:text-linen transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="border border-linen/30 bg-linen/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-linen hover:border-linen/60 hover:bg-linen/20 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Full-Bleed Atmospheric Kitchen Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-obsidian pt-16 text-linen">
        {/* Animated Background Photograph */}
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.03 }}
          animate={{ scale: 1.09 }}
          transition={{ duration: 22, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src="/images/kitchen-hero.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-75"
          />
        </motion.div>

        {/* Warm Obsidian & Forest Charcoal Gradient Overlay (Zero Blue) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/55 to-obsidian/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/40 to-obsidian/65"
        />

        {/* Top-Right Live Telemetry Pill */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="absolute right-6 top-24 z-20 hidden items-center gap-2.5 rounded-full border border-linen/20 bg-obsidian/75 px-4 py-1.5 backdrop-blur-md sm:inline-flex"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              health?.status === "ok"
                ? "animate-pulse bg-sage-light"
                : healthError
                  ? "bg-terracotta"
                  : "bg-ochre"
            }`}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-linen/90">
            {health?.status === "ok"
              ? `API ONLINE · ${health.database.engine.toUpperCase()} · 8 ROLES`
              : healthError
                ? "API OFFLINE · CHECK BACKEND"
                : "CHECKING LIVE TELEMETRY..."}
          </span>
        </motion.div>

        {/* Centered Editorial Hero Copy */}
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-xs uppercase tracking-[0.28em] text-linen/75"
          >
            KITCHENMIND AI · PREDICTIVE KITCHEN &amp; INGREDIENT PLATFORM
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="font-editorial mt-5 text-4xl font-semibold uppercase leading-[1.06] tracking-wide text-linen sm:text-6xl lg:text-[4.25rem]"
          >
            PREDICTIVE KITCHEN OPS.
            <span className="mt-1 block italic font-medium tracking-normal text-linen/95">
              EFFORTLESS CULINARY
            </span>
            INTELLIGENCE.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-linen/80 sm:text-base"
          >
            Forecast dish demand across branches, monitor batch freshness with FEFO precision,
            prevent avoidable food waste, and guide every prep shift on live verified inventory.
          </motion.p>

          {/* Reference-Style Rectangular Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 border border-linen/45 bg-obsidian/55 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-linen backdrop-blur-sm hover:border-linen hover:bg-linen/15 transition-all"
            >
              {isAuthenticated ? "Open Workspace" : "Get Started"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <a
              href="#modules"
              className="inline-flex items-center border border-linen/20 bg-obsidian/70 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-linen/90 backdrop-blur-sm hover:border-linen/50 hover:text-linen transition-all"
            >
              Explore Platform
            </a>

            <Link
              to="/login"
              className="inline-flex items-center border border-sage-light/40 bg-sage px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-linen hover:bg-sage-dark transition-all"
            >
              Staff Sign In
            </Link>
          </motion.div>
        </div>

        {/* Bottom Animated Scroll Indicator */}
        <motion.a
          href="#workflow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-linen/65 hover:text-linen transition-colors"
        >
          <span className="flex h-8 w-5 items-start justify-center rounded-full border border-linen/40 p-1">
            <motion.span
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="h-1.5 w-1 rounded-full bg-terracotta"
            />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.26em]">Scroll</span>
        </motion.a>
      </section>

      {/* Section 2: Culinary Prep Showcase */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-stoneborder bg-obsidian p-2 shadow-elevated">
              <img
                src="/images/prep-station.jpg"
                alt="Organized artisan restaurant prep station with fresh herbs and prep ledger"
                className="aspect-video w-full rounded-xl object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              From Prep Table To Balance Sheet
            </p>
            <h2 className="font-editorial mt-3 text-3xl font-semibold leading-tight text-espresso sm:text-4xl">
              Every ounce of prep tied to real recipes and batch expiry.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-oliveink sm:text-base">
              Instead of disconnected spreadsheets or guesswork prep lists, KitchenMind links
              recipe ingredients, batch shelf life, and time-aware demand models into one
              verifiable operational ledger.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stoneborder bg-white p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-sage-dark">
                  Zero Data Leakage
                </p>
                <p className="mt-1 text-sm font-medium text-espresso">
                  Chronological ML splits prevent future order leakage during training.
                </p>
              </div>
              <div className="rounded-xl border border-stoneborder bg-white p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-terracotta">
                  Actual vs Predicted
                </p>
                <p className="mt-1 text-sm font-medium text-espresso">
                  Measured waste records are always stored separately from forecasts.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 3: Platform Architecture Pillars */}
      <section id="modules" className="border-y border-stoneborder bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
                Platform Architecture
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-semibold text-espresso sm:text-4xl">
                Built for working kitchens, stock rooms, and restaurant owners.
              </h2>
            </div>
            <span className="rounded-full border border-stoneborder bg-sandstone px-3.5 py-1.5 font-mono text-xs text-oliveink">
              20 Core Modules · 15 ML Capabilities
            </span>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.article
                  key={cap.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -3 }}
                  className="group relative overflow-hidden rounded-2xl border border-stoneborder bg-linen/75 p-6 shadow-card transition-colors hover:bg-sandstone/75"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 ${cap.accent}`} />
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-stoneborder bg-white text-sage group-hover:border-sage/40">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-stoneborder bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-oliveink">
                      {cap.tag}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-5 text-2xl font-semibold text-espresso">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-oliveink">{cap.detail}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: 8-Role Access Matrix */}
      <section id="roles" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ochre">
            Role-Based Governance
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-semibold text-espresso sm:text-4xl">
            Eight specialized workspaces, isolated by branch.
          </h2>
        </div>

        <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ROLE_HIGHLIGHTS.map((item, idx) => (
            <motion.div
              key={item.role}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="rounded-xl border border-stoneborder bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-sage-dark">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {item.role}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-oliveink">{item.scope}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Section 5: Live System Readiness Panel */}
      <section id="status" className="border-t border-stoneborder bg-obsidian py-16 text-linen">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-ochre">
              <Sparkles className="h-3.5 w-3.5" />
              Phase 1 Live Backend Telemetry
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-semibold text-linen sm:text-4xl">
              Ready to run locally with real JWT authentication &amp; RBAC.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-linen/75">
              Sign in with one of the seeded restaurant role accounts or register a new profile to
              inspect active sessions, login activity logs, and admin role management.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-terracotta px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-linen hover:bg-terracotta-dark transition-colors"
              >
                Open Login &amp; Sample Accounts
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 border border-linen/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-linen hover:bg-linen/10 transition-colors"
              >
                Register Account
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-linen/15 bg-charcoal p-6">
              <div className="flex items-center justify-between border-b border-linen/10 pb-3.5">
                <span className="font-mono text-xs uppercase tracking-wider text-linen/70">
                  Live Health Probe
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    health?.status === "ok"
                      ? "bg-sage/25 text-sage-light"
                      : healthError
                        ? "bg-rust/30 text-terracotta"
                        : "bg-ochre/25 text-ochre"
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
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-linen/65">Service</dt>
                  <dd className="font-mono text-linen">{health?.service ?? "kitchenmind-api"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-linen/65">Version</dt>
                  <dd className="font-mono text-linen">{health?.version ?? "0.1.0"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-linen/65">Database Engine</dt>
                  <dd className="font-mono text-linen">{health?.database?.engine ?? "—"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-linen/65">Active Modules</dt>
                  <dd className="font-mono text-sage-light">
                    {health?.active_modules?.join(", ") ?? "accounts"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-linen/10 bg-obsidian py-6 text-linen/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-sage-light" />
            KitchenMind — Self-Hosted Predictive Kitchen &amp; Ingredient Platform
          </span>
          <span className="font-mono">Django + DRF · React + TypeScript · PostgreSQL · Scikit-Learn</span>
        </div>
      </footer>
    </div>
  );
}
