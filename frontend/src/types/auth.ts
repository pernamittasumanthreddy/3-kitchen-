export type RoleCode =
  | "SUPER_ADMIN"
  | "RESTAURANT_OWNER"
  | "RESTAURANT_MANAGER"
  | "HEAD_CHEF"
  | "KITCHEN_STAFF"
  | "INVENTORY_MANAGER"
  | "PURCHASE_MANAGER"
  | "ANALYST";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  job_title: string;
  role_code: RoleCode;
  role_name: string;
  permissions: string[];
  default_restaurant_id: string | null;
  default_branch_id: string | null;
  is_active: boolean;
  mfa_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

export interface RoleSummary {
  id: string;
  code: RoleCode;
  name: string;
  description: string;
  is_system: boolean;
  permissions: string[];
}

export interface UserSessionRecord {
  id: string;
  ip_address: string | null;
  user_agent: string;
  expires_at: string;
  revoked_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface LoginActivityRecord {
  id: string;
  user_email: string | null;
  email_attempted: string;
  ip_address: string | null;
  user_agent: string;
  success: boolean;
  failure_reason: string;
  created_at: string;
}

export interface HealthStatus {
  status: string;
  service: string;
  version: string;
  database: {
    engine: string;
    connected: boolean;
  };
  active_modules: string[];
}
