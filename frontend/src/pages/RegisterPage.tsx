import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";

import { BrandMark } from "../components/BrandMark";
import { ApiError } from "../services/apiClient";
import { authService } from "../services/authService";
import { useAppDispatch } from "../store";
import { setAuthenticatedUser } from "../store/authSlice";
import type { RoleCode } from "../types/auth";

const SELF_ROLES: { code: Exclude<RoleCode, "SUPER_ADMIN">; label: string }[] = [
  { code: "RESTAURANT_OWNER", label: "Restaurant Owner" },
  { code: "RESTAURANT_MANAGER", label: "Restaurant Manager" },
  { code: "HEAD_CHEF", label: "Head Chef" },
  { code: "INVENTORY_MANAGER", label: "Inventory Manager" },
  { code: "PURCHASE_MANAGER", label: "Purchase Manager" },
  { code: "KITCHEN_STAFF", label: "Kitchen Staff" },
  { code: "ANALYST", label: "Operations Analyst" },
];

export function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [roleCode, setRoleCode] = useState<Exclude<RoleCode, "SUPER_ADMIN">>("RESTAURANT_OWNER");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.register({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        job_title: jobTitle.trim(),
        role_code: roleCode,
        password,
        confirm_password: confirmPassword,
      });
      dispatch(setAuthenticatedUser(res.user));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Registration failed. Please verify backend connectivity.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-linen px-4 py-12">
      <div className="mx-auto w-full max-w-lg">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-oliveink hover:text-espresso"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to KitchenMind
        </Link>

        <div className="mt-5 rounded-2xl border border-stoneborder bg-white p-8 shadow-card">
          <BrandMark />
          <h1 className="font-editorial mt-6 text-2xl font-semibold text-espresso">
            Create your KitchenMind account
          </h1>
          <p className="mt-1 text-sm text-oliveink">
            Register an operational profile with role-scoped permissions.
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-espresso">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-role" className="block text-sm font-medium text-espresso">
                  Operational Role
                </label>
                <select
                  id="reg-role"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value as Exclude<RoleCode, "SUPER_ADMIN">)}
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                >
                  {SELF_ROLES.map((role) => (
                    <option key={role.code} value={role.code}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-espresso">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@bistrogroup.com"
                className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-espresso">
                  Phone (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 0140"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-title" className="block text-sm font-medium text-espresso">
                  Kitchen / Job Title
                </label>
                <input
                  id="reg-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Executive Chef"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-espresso">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-espresso">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1.5 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-sage px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-dark disabled:opacity-60 transition-colors"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-oliveink">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-sage-dark hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
