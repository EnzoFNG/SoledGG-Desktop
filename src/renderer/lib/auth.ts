/**
 * Cliente HTTP de autenticação. Conversa com os endpoints `/api/auth/*` do
 * backend `SoledGG-Backend`. Mantém o access token em memória (Authorization
 * Bearer), enquanto o refresh token é persistido via `secureStorage`.
 */
import type { MainResponse } from "./api";

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "https://api.5.161.52.206.sslip.io";

export type UserRole = "Member" | "Expert" | "Admin";
export type UserPlan = "Free" | "Premium";

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface MeResponse {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  plan: UserPlan;
  summonerName?: string | null;
  preferredRegion?: string | null;
}

let accessTokenInMemory: string | null = null;

export function setAccessToken(token: string | null) {
  accessTokenInMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenInMemory;
}

class AuthHttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Array<{ key: string; message: string }>,
  ) {
    super(message);
  }
}

async function authFetch<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (init.auth && accessTokenInMemory) {
    headers.set("Authorization", `Bearer ${accessTokenInMemory}`);
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  let body: MainResponse<T> | null = null;
  try {
    body = (await res.json()) as MainResponse<T>;
  } catch {
    // resposta sem corpo
  }

  if (!res.ok) {
    const message = body?.errors?.[0]?.message ?? body?.message ?? `Erro ${res.status}`;
    throw new AuthHttpError(res.status, message, body?.errors);
  }

  return body?.data as T;
}

// ---------- Endpoints ----------

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  riotPuuid?: string | null;
  preferredRegion?: string | null;
  summonerName?: string | null;
}

export interface RegisterResponse {
  userId: string;
  email: string;
}

export const register = (payload: RegisterPayload) =>
  authFetch<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const confirmEmail = (email: string, code: string) =>
  authFetch<boolean>("/api/auth/confirm-email", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });

export const requestCode = (
  email: string,
  purpose: "EmailConfirmation" | "PasswordlessLogin" | "PasswordReset",
) =>
  authFetch<boolean>("/api/auth/request-code", {
    method: "POST",
    body: JSON.stringify({ email, purpose }),
  });

export const login = (email: string, password: string) =>
  authFetch<AuthSession>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const passwordlessLogin = (email: string, code: string) =>
  authFetch<AuthSession>("/api/auth/login/passwordless", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });

export const refreshSession = (refreshToken: string) =>
  authFetch<AuthSession>("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

export const logout = (refreshToken: string) =>
  authFetch<boolean>("/api/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

export const resetPassword = (email: string, code: string, newPassword: string) =>
  authFetch<boolean>("/api/auth/password/reset", {
    method: "POST",
    body: JSON.stringify({ email, code, newPassword }),
  });

export const fetchMe = () =>
  authFetch<MeResponse>("/api/auth/me", { method: "GET", auth: true });

export { AuthHttpError };
