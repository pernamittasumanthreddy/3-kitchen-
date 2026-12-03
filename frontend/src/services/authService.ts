import type {
  AuthResponse,
  AuthUser,
  HealthStatus,
  LoginActivityRecord,
  RoleCode,
  RoleSummary,
  UserSessionRecord,
} from "../types/auth";
import { apiRequest, getStoredTokens, setStoredTokens } from "./apiClient";

export interface RegisterPayload {
  email: string;
  full_name: string;
  password: string;
  confirm_password: string;
  phone?: string;
  job_title?: string;
  role_code?: Exclude<RoleCode, "SUPER_ADMIN">;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  getHealth(): Promise<HealthStatus> {
    return apiRequest<HealthStatus>("/health/", { skipAuth: true });
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>("/auth/login/", {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuth: true,
    });
    setStoredTokens(res.tokens);
    return res;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuth: true,
    });
    setStoredTokens(res.tokens);
    return res;
  },

  async logout(): Promise<void> {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await apiRequest<{ detail: string }>("/auth/logout/", {
          method: "POST",
          body: JSON.stringify({ refresh: tokens.refresh }),
        });
      }
    } finally {
      setStoredTokens(null);
    }
  },

  requestPasswordReset(email: string): Promise<{ detail: string }> {
    return apiRequest<{ detail: string }>("/auth/password-reset/request/", {
      method: "POST",
      body: JSON.stringify({ email }),
      skipAuth: true,
    });
  },

  getProfile(): Promise<AuthUser> {
    return apiRequest<AuthUser>("/accounts/profile/");
  },

  updateProfile(payload: Partial<Pick<AuthUser, "full_name" | "phone" | "job_title" | "mfa_enabled">>): Promise<AuthUser> {
    return apiRequest<AuthUser>("/accounts/profile/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  changePassword(payload: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }): Promise<{ detail: string }> {
    return apiRequest<{ detail: string }>("/accounts/change-password/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async listSessions(): Promise<UserSessionRecord[]> {
    const data = await apiRequest<{ results?: UserSessionRecord[] } | UserSessionRecord[]>("/accounts/sessions/");
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  revokeSession(sessionId: string): Promise<{ detail: string }> {
    return apiRequest<{ detail: string }>(`/accounts/sessions/${sessionId}/revoke/`, {
      method: "POST",
    });
  },

  async listLoginActivity(): Promise<LoginActivityRecord[]> {
    const data = await apiRequest<{ results?: LoginActivityRecord[] } | LoginActivityRecord[]>(
      "/accounts/login-activity/"
    );
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  listRoles(): Promise<RoleSummary[]> {
    return apiRequest<RoleSummary[]>("/accounts/roles/");
  },

  listUsers(): Promise<AuthUser[]> {
    return apiRequest<AuthUser[]>("/accounts/users/");
  },

  createUser(payload: {
    email: string;
    full_name: string;
    password: string;
    phone?: string;
    job_title?: string;
    role_code: RoleCode;
  }): Promise<AuthUser> {
    return apiRequest<AuthUser>("/accounts/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateUser(
    userId: string,
    payload: Partial<{
      full_name: string;
      phone: string;
      job_title: string;
      role_code: RoleCode;
      is_active: boolean;
    }>
  ): Promise<AuthUser> {
    return apiRequest<AuthUser>(`/accounts/users/${userId}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};
