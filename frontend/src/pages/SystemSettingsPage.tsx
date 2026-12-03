import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Key, Laptop, User } from "lucide-react";

import { AppLayout } from "../layouts/AppLayout";
import { ApiError } from "../services/apiClient";
import { authService } from "../services/authService";
import { useAppDispatch, useAppSelector } from "../store";
import { setAuthenticatedUser } from "../store/authSlice";
import type { UserSessionRecord } from "../types/auth";

export function SystemSettingsPage() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [jobTitle, setJobTitle] = useState(user?.job_title ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [sessions, setSessions] = useState<UserSessionRecord[]>([]);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone);
      setJobTitle(user.job_title);
    }
  }, [user]);

  useEffect(() => {
    authService.listSessions().then(setSessions).catch(() => null);
  }, []);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      const updated = await authService.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
        job_title: jobTitle.trim(),
      });
      dispatch(setAuthenticatedUser(updated));
      setNotice({ type: "ok", text: "Profile details saved." });
    } catch (err) {
      setNotice({
        type: "err",
        text: err instanceof ApiError ? err.message : "Could not save profile.",
      });
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (newPassword !== confirmPassword) {
      setNotice({ type: "err", text: "New passwords do not match." });
      return;
    }
    try {
      const res = await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice({ type: "ok", text: res.detail });
    } catch (err) {
      setNotice({
        type: "err",
        text: err instanceof ApiError ? err.message : "Failed to update password.",
      });
    }
  }

  async function handleRevokeSession(sessionId: string) {
    setNotice(null);
    try {
      await authService.revokeSession(sessionId);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId ? { ...s, is_active: false, revoked_at: new Date().toISOString() } : s
        )
      );
      setNotice({ type: "ok", text: "Session revoked." });
    } catch (err) {
      setNotice({
        type: "err",
        text: err instanceof ApiError ? err.message : "Could not revoke session.",
      });
    }
  }

  return (
    <AppLayout
      title="Account & Security Settings"
      subtitle="Update your profile information, change your password, and manage active sessions."
    >
      {notice && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            notice.type === "ok"
              ? "border-sage/30 bg-sage-soft text-sage-dark"
              : "border-rust/30 bg-rust-soft text-rust"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-sage" />
            <h2 className="font-editorial text-lg font-semibold text-espresso">Profile Details</h2>
          </div>
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-oliveink">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-sage px-4 py-2 text-sm font-semibold text-white hover:bg-sage-dark transition-colors"
            >
              Save Profile
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 text-terracotta" />
            <h2 className="font-editorial text-lg font-semibold text-espresso">Change Password</h2>
          </div>
          <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-oliveink">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3.5 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-dark transition-colors"
            >
              Update Password
            </button>
          </form>
        </section>
      </div>

      {/* Active Sessions */}
      <section className="mt-6 rounded-xl border border-stoneborder bg-white p-6 shadow-card">
        <div className="flex items-center gap-2">
          <Laptop className="h-4 w-4 text-ochre" />
          <h2 className="font-editorial text-lg font-semibold text-espresso">
            Recorded Sessions ({sessions.length})
          </h2>
        </div>
        <div className="mt-4 divide-y divide-stoneborder">
          {sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-mono text-xs text-espresso">
                  {s.ip_address ?? "Local client"} ·{" "}
                  <span className={s.is_active ? "text-sage-dark" : "text-rust"}>
                    {s.is_active ? "Active" : "Revoked"}
                  </span>
                </p>
                <p className="mt-0.5 max-w-xl truncate text-xs text-oliveink">
                  {s.user_agent || "Standard client"} · Started{" "}
                  {new Date(s.created_at).toLocaleString()}
                </p>
              </div>
              {s.is_active && (
                <button
                  type="button"
                  onClick={() => handleRevokeSession(s.id)}
                  className="rounded-md border border-rust/30 bg-rust-soft px-3 py-1 text-xs font-medium text-rust hover:bg-rust/15"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
