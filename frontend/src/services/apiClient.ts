const API_BASE = import.meta.env.VITE_API_URL ?? "/api/v1";
const STORAGE_KEY = "kitchenmind_tokens";

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getStoredTokens(): { access: string; refresh: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.access && parsed?.refresh) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens: { access: string; refresh: string } | null): void {
  if (!tokens) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

function parseErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "Request failed.";
  const p = payload as Record<string, unknown>;
  if (p.error && typeof p.error === "object") {
    const err = p.error as Record<string, unknown>;
    if (typeof err.message === "string" && err.message && err.message !== "Request failed.") {
      return err.message;
    }
    if (err.details && typeof err.details === "object") {
      const first = Object.values(err.details as Record<string, unknown>)[0];
      if (Array.isArray(first) && typeof first[0] === "string") return first[0];
      if (typeof first === "string") return first;
    }
  }
  if (typeof p.detail === "string") return p.detail;
  return "Request failed. Please check your input.";
}

async function refreshAccessToken(): Promise<string | null> {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;

  const response = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: tokens.refresh }),
  });

  if (!response.ok) {
    setStoredTokens(null);
    return null;
  }
  const data = (await response.json()) as { access: string; refresh?: string };
  const updated = {
    access: data.access,
    refresh: data.refresh ?? tokens.refresh,
  };
  setStoredTokens(updated);
  return updated.access;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;
  const tokens = getStoredTokens();

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Content-Type") && rest.body) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (!skipAuth && tokens?.access) {
    requestHeaders.set("Authorization", `Bearer ${tokens.access}`);
  }

  let response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  if (response.status === 401 && !skipAuth && tokens?.refresh) {
    const nextAccess = await refreshAccessToken();
    if (nextAccess) {
      requestHeaders.set("Authorization", `Bearer ${nextAccess}`);
      response = await fetch(`${API_BASE}${path}`, {
        ...rest,
        headers: requestHeaders,
      });
    }
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const details =
      payload && typeof payload === "object" && "error" in payload
        ? (payload as { error: { details?: unknown } }).error.details
        : payload;
    throw new ApiError(parseErrorMessage(payload), response.status, details);
  }

  return payload as T;
}
