import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { ApiError } from "../services/apiClient";
import { authService } from "../services/authService";
import { useAppDispatch } from "../store";
import { setAuthenticatedUser } from "../store/authSlice";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.login({ email: email.trim(), password });
      dispatch(setAuthenticatedUser(res.user));
      navigate(res.user.role_code === "SUPER_ADMIN" ? "/admin" : redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach the KitchenMind server.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetRequest(e: FormEvent) {
    e.preventDefault();
    setResetMessage(null);
    if (!resetEmail.trim()) return;
    try {
      const res = await authService.requestPasswordReset(resetEmail.trim());
      setResetMessage(res.detail);
    } catch {
      setResetMessage("Could not process reset request right now.");
    }
  }

  return (
    <div className="min-h-screen bg-linen lg:grid lg:grid-cols-12">
      {/* Left Atmospheric Culinary Showcase */}
      <div className="relative hidden overflow-hidden bg-obsidian text-linen lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/kitchen-hero.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/65 to-obsidian/80" />

        <div className="relative z-10 flex items-center justify-between">
          <BrandMark theme="dark" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-linen/75 hover:text-linen"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ochre">
            Role-Scoped Access
          </p>
          <h2 className="font-editorial mt-3 text-4xl font-semibold leading-tight text-linen">
            Precision prep begins before the doors open.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-linen/75">
            Every sign-in is audited with session tracking and branch-level permissions across
            management, chefs, inventory, and procurement teams.
          </p>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto w-full max-w-md"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-oliveink hover:text-espresso lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to KitchenMind
          </Link>

          <div className="mt-4 rounded-2xl border border-stoneborder bg-white p-8 shadow-card">
            <div className="lg:hidden">
              <BrandMark />
            </div>
            <h1 className="font-editorial mt-2 text-3xl font-semibold text-espresso lg:mt-0">
              Sign in to your kitchen
            </h1>
            <p className="mt-1 text-sm text-oliveink">
              Access inventory ledgers, forecasts, and prep schedules for your branch.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-rust/30 bg-rust-soft p-3 text-sm text-rust"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-espresso">
                  Work Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chef@restaurant.com"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2.5 text-sm text-espresso placeholder:text-oliveink/60 focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-espresso">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReset((v) => !v);
                      setResetEmail(email);
                    }}
                    className="text-xs font-medium text-terracotta hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2.5 text-sm text-espresso placeholder:text-oliveink/60 focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-sage px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-dark disabled:opacity-60 transition-colors"
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {showReset && (
              <form
                onSubmit={handleResetRequest}
                className="mt-5 rounded-xl border border-stoneborder bg-sandstone/70 p-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-espresso">
                  <KeyRound className="h-3.5 w-3.5 text-ochre" />
                  Request Password Reset
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="Account email"
                    className="flex-1 rounded-lg border border-stoneborder bg-white px-3 py-1.5 text-sm focus:border-sage focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-espresso px-3 py-1.5 text-xs font-semibold text-white hover:bg-oliveink"
                  >
                    Send
                  </button>
                </div>
                {resetMessage && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-sage-dark">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {resetMessage}
                  </p>
                )}
              </form>
            )}

            <p className="mt-6 text-center text-sm text-oliveink">
              New to KitchenMind?{" "}
              <Link to="/register" className="font-semibold text-sage-dark hover:underline">
                Create restaurant account
              </Link>
            </p>

            <div className="mt-6 rounded-xl border border-stoneborder bg-sandstone/65 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                Sample Dev Accounts (Password: <span className="font-mono">KitchenMind#2026</span>)
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {[
                  { label: "Super Admin", email: "admin@kitchenmind.local" },
                  { label: "Owner", email: "owner@kitchenmind.local" },
                  { label: "Head Chef", email: "chef@kitchenmind.local" },
                  { label: "Inventory Mgr", email: "inventory@kitchenmind.local" },
                ].map((acct) => (
                  <button
                    key={acct.email}
                    type="button"
                    onClick={() => {
                      setEmail(acct.email);
                      setPassword("KitchenMind#2026");
                      setError(null);
                    }}
                    className="rounded-lg border border-stoneborder bg-white px-2.5 py-1.5 text-left text-xs hover:border-sage/50 hover:bg-linen transition-colors"
                  >
                    <span className="block font-semibold text-espresso">{acct.label}</span>
                    <span className="block truncate font-mono text-[11px] text-oliveink">
                      {acct.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
