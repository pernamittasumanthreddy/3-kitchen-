import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, UserPlus, Users } from "lucide-react";

import { AppLayout } from "../layouts/AppLayout";
import { ApiError } from "../services/apiClient";
import { authService } from "../services/authService";
import type { AuthUser, LoginActivityRecord, RoleCode, RoleSummary } from "../types/auth";

export function AdminDashboardPage() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [logs, setLogs] = useState<LoginActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<RoleCode>("HEAD_CHEF");

  async function loadAll() {
    setLoading(true);
    try {
      const [u, r, l] = await Promise.all([
        authService.listUsers(),
        authService.listRoles(),
        authService.listLoginActivity(),
      ]);
      setUsers(u);
      setRoles(r);
      setLogs(l);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof ApiError ? err.message : "Failed to load admin data.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const created = await authService.createUser({
        full_name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role_code: newRole,
      });
      setUsers((prev) => [created, ...prev]);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setFeedback({ type: "ok", text: `Created user ${created.email} (${created.role_code}).` });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof ApiError ? err.message : "Could not create user.",
      });
    }
  }

  async function handleToggleActive(target: AuthUser) {
    setFeedback(null);
    try {
      const updated = await authService.updateUser(target.id, {
        is_active: !target.is_active,
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setFeedback({
        type: "ok",
        text: `${updated.email} is now ${updated.is_active ? "active" : "disabled"}.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof ApiError ? err.message : "Could not update user status.",
      });
    }
  }

  async function handleRoleChange(target: AuthUser, nextRole: RoleCode) {
    setFeedback(null);
    try {
      const updated = await authService.updateUser(target.id, { role_code: nextRole });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setFeedback({
        type: "ok",
        text: `Updated ${updated.email} role to ${updated.role_code}.`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof ApiError ? err.message : "Could not update user role.",
      });
    }
  }

  return (
    <AppLayout
      title="Administration & Access Control"
      subtitle="Manage restaurant staff accounts, role assignments, and authentication audit logs."
    >
      {feedback && (
        <div
          className={`mb-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "ok"
              ? "border-sage/30 bg-sage-soft text-sage-dark"
              : "border-rust/30 bg-rust-soft text-rust"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create Staff Member Form */}
        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card lg:col-span-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-terracotta" />
            <h2 className="font-editorial text-lg font-semibold text-espresso">
              Provision Team User
            </h2>
          </div>

          <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-oliveink">Full Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Marcus Vance"
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">Email</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="marcus@kitchen.com"
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">Temporary Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-oliveink">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as RoleCode)}
                className="mt-1 w-full rounded-lg border border-stoneborder bg-linen/50 px-3 py-2 text-sm focus:border-sage focus:bg-white focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-sage px-4 py-2 text-sm font-semibold text-white hover:bg-sage-dark transition-colors"
            >
              Add Team Member
            </button>
          </form>
        </section>

        {/* Users Table */}
        <section className="rounded-xl border border-stoneborder bg-white p-6 shadow-card lg:col-span-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-sage" />
              <h2 className="font-editorial text-lg font-semibold text-espresso">
                Registered Accounts ({users.length})
              </h2>
            </div>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-oliveink">Loading directory...</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stoneborder text-xs uppercase tracking-wider text-oliveink">
                    <th className="py-2.5 pr-4">User</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stoneborder">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-espresso">{u.full_name}</p>
                        <p className="text-xs text-oliveink">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role_code}
                          onChange={(e) => handleRoleChange(u, e.target.value as RoleCode)}
                          className="rounded-md border border-stoneborder bg-linen/60 px-2 py-1 font-mono text-xs text-espresso focus:border-sage focus:outline-none"
                        >
                          {roles.map((r) => (
                            <option key={r.code} value={r.code}>
                              {r.code}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            u.is_active
                              ? "bg-sage-soft text-sage-dark"
                              : "bg-rust-soft text-rust"
                          }`}
                        >
                          {u.is_active ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u)}
                          className="rounded-md border border-stoneborder px-2.5 py-1 text-xs font-medium text-espresso hover:bg-sandstone"
                        >
                          {u.is_active ? "Disable" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Login Activity Audit Log */}
      <section className="mt-6 rounded-xl border border-stoneborder bg-white p-6 shadow-card">
        <h2 className="font-editorial text-lg font-semibold text-espresso">
          Recent Authentication Activity
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stoneborder text-xs uppercase tracking-wider text-oliveink">
                <th className="py-2 pr-4">Email Attempted</th>
                <th className="py-2 pr-4">Outcome</th>
                <th className="py-2 pr-4">Reason</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stoneborder">
              {logs.slice(0, 10).map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs text-espresso">
                    {log.email_attempted}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        log.success ? "bg-sage-soft text-sage-dark" : "bg-rust-soft text-rust"
                      }`}
                    >
                      {log.success ? "Success" : "Failed"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-oliveink">
                    {log.failure_reason || "—"}
                  </td>
                  <td className="py-2.5 font-mono text-xs text-oliveink">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppLayout>
  );
}
