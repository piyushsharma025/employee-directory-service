import type { AuthTokens } from "../types/employee";

const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const ACCESS_TOKEN_KEY = "emp_dir_access_token";
const REFRESH_TOKEN_KEY = "emp_dir_refresh_token";

export interface ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
}

type SessionExpiredHandler = () => void;
let onSessionExpired: SessionExpiredHandler | null = null;

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null): void {
  onSessionExpired = handler;
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens(tokens: AuthTokens | null): void {
  if (!tokens || !tokens.accessToken) {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    return;
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

export function clearAuthTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function canManageEmployees(): boolean {
  const token = getAccessToken();
  if (!token) return false;

  const payload = decodeJwtPayload(token);
  if (!payload) return false;

  const candidates: string[] = [];
  if (typeof payload.role === "string") {
    candidates.push(payload.role);
  }
  if (Array.isArray(payload.roles)) {
    candidates.push(
      ...payload.roles.filter((r): r is string => typeof r === "string")
    );
  }
  if (Array.isArray(payload.authorities)) {
    candidates.push(
      ...payload.authorities.filter((a): a is string => typeof a === "string")
    );
  }
  if (typeof payload.scope === "string") {
    candidates.push(...payload.scope.split(/\s+/));
  }

  return candidates.some((item) => {
    const normalized = item.toUpperCase();
    return (
      normalized === "ADMIN" ||
      normalized === "ROLE_ADMIN" ||
      normalized.includes("ADMIN") ||
      normalized.includes("WRITE")
    );
  });
}

export function extractTokens(raw: unknown): AuthTokens | null {
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const nestedData =
    typeof obj.data === "object" && obj.data !== null
      ? (obj.data as Record<string, unknown>)
      : obj;

  const accessToken =
    (nestedData.accessToken as string | undefined) ||
    (nestedData.token as string | undefined) ||
    (nestedData.jwt as string | undefined) ||
    (nestedData.access_token as string | undefined);

  const refreshToken =
    (nestedData.refreshToken as string | undefined) ||
    (nestedData.refresh_token as string | undefined);

  if (!accessToken) return null;
  return { accessToken, refreshToken };
}

async function parseResponsePayload(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  if (response.status === 204) return null;
  return isJson ? await response.json() : await response.text();
}

function buildApiError(status: number, payload: unknown): ApiError {
  let message = `Request failed (${status})`;
  let fieldErrors: Record<string, string> = {};

  if (typeof payload === "object" && payload !== null) {
    const errObj = payload as {
      message?: string;
      error?: string;
      detail?: string;
      errors?: Record<string, string>;
    };
    message = errObj.message || errObj.error || errObj.detail || message;
    if (errObj.errors && typeof errObj.errors === "object") {
      fieldErrors = errObj.errors;
    }
  } else if (typeof payload === "string" && payload.trim()) {
    message = payload.trim();
  }

  const error = new Error(message) as ApiError;
  error.status = status;
  error.fieldErrors = fieldErrors;
  return error;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const currentRefresh = getRefreshToken();
  if (!currentRefresh) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: currentRefresh }),
        });
        if (!response.ok) return null;
        const payload = await parseResponsePayload(response);
        const nextTokens = extractTokens(payload);
        if (!nextTokens?.accessToken) return null;

        setAuthTokens({
          accessToken: nextTokens.accessToken,
          refreshToken: nextTokens.refreshToken || currentRefresh,
        });
        return nextTokens.accessToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  _retryAfterRefresh?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { skipAuth = false, _retryAfterRefresh = false, ...fetchOptions } =
    options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((fetchOptions.headers as Record<string, string>) || {}),
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
  });

  const payload = await parseResponsePayload(response);

  if (
    response.status === 401 &&
    !skipAuth &&
    !_retryAfterRefresh &&
    getRefreshToken()
  ) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      return apiRequest<T>(path, {
        ...options,
        _retryAfterRefresh: true,
      });
    }
    clearAuthTokens();
    onSessionExpired?.();
  } else if (response.status === 401 && !skipAuth) {
    clearAuthTokens();
    onSessionExpired?.();
  }

  if (!response.ok) {
    throw buildApiError(response.status, payload);
  }

  return payload as T;
}
