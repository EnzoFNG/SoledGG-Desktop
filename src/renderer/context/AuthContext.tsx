import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchMe,
  login as apiLogin,
  logout as apiLogout,
  passwordlessLogin as apiPasswordlessLogin,
  refreshSession,
  setAccessToken,
  type AuthSession,
  type MeResponse,
  type UserPlan,
  type UserRole,
} from "../lib/auth";
import {
  clearRefreshToken,
  loadRefreshToken,
  saveRefreshToken,
} from "../lib/secureStorage";

const DEV_PLAN_OVERRIDE_KEY = "soledgg.devPlanOverride";
const DEV_ROLE_OVERRIDE_KEY = "soledgg.devRoleOverride";

export interface AuthState {
  status: "loading" | "authenticated" | "unauthenticated";
  user: MeResponse | null;
  effectivePlan: UserPlan;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithCode: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  /** DEV: alterna o plano apresentado na UI sem alterar o backend. */
  setDevPlan: (plan: UserPlan) => void;
  devPlanOverride: UserPlan | null;
  /** DEV: força um role na UI (ex.: "Admin") sem alterar o backend. */
  setDevRole: (role: UserRole | null) => void;
  devRoleOverride: UserRole | null;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const isDev = !!import.meta.env.DEV;

function readDevPlanOverride(): UserPlan | null {
  try {
    const raw = localStorage.getItem(DEV_PLAN_OVERRIDE_KEY);
    if (raw === "Free" || raw === "Premium") return raw;
  } catch {
    // ignore
  }
  return null;
}

function readDevRoleOverride(): UserRole | null {
  try {
    const raw = localStorage.getItem(DEV_ROLE_OVERRIDE_KEY);
    if (raw === "Admin" || raw === "Expert" || raw === "Member") {
      return raw as UserRole;
    }
  } catch {
    // ignore
  }
  return null;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [status, setStatus] = useState<AuthState["status"]>("loading");
  const [devPlanOverride, setDevPlanOverrideState] = useState<UserPlan | null>(
    () => (isDev ? readDevPlanOverride() : null),
  );
  const [devRoleOverride, setDevRoleOverrideState] = useState<UserRole | null>(
    () => (isDev ? readDevRoleOverride() : null),
  );
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applySession = useCallback(async (session: AuthSession) => {
    setAccessToken(session.accessToken);
    await saveRefreshToken(session.refreshToken);
    const me = await fetchMe();
    setUser(me);
    setStatus("authenticated");
    scheduleRefresh(session.expiresAt);
  }, []);

  const clearSession = useCallback(async () => {
    if (refreshTimer.current) {
      clearTimeout(refreshTimer.current);
      refreshTimer.current = null;
    }
    setAccessToken(null);
    await clearRefreshToken();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const refresh = useCallback(async () => {
    const stored = await loadRefreshToken();
    if (!stored) {
      await clearSession();
      return;
    }
    try {
      const session = await refreshSession(stored);
      await applySession(session);
    } catch {
      await clearSession();
    }
  }, [applySession, clearSession]);

  const scheduleRefresh = useCallback(
    (expiresAtIso: string) => {
      const expiresAt = new Date(expiresAtIso).getTime();
      const now = Date.now();
      // Renova 60s antes de expirar; clamp em 30s mínimo para evitar loop.
      const delay = Math.max(30_000, expiresAt - now - 60_000);
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => {
        refresh().catch(() => undefined);
      }, delay);
    },
    [refresh],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const session = await apiLogin(email, password);
      await applySession(session);
    },
    [applySession],
  );

  const loginWithCode = useCallback(
    async (email: string, code: string) => {
      const session = await apiPasswordlessLogin(email, code);
      await applySession(session);
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    const stored = await loadRefreshToken();
    if (stored) {
      try {
        await apiLogout(stored);
      } catch {
        // ignore — limpamos localmente independente disso
      }
    }
    await clearSession();
  }, [clearSession]);

  const setDevPlan = useCallback((plan: UserPlan) => {
    setDevPlanOverrideState(plan);
    try {
      localStorage.setItem(DEV_PLAN_OVERRIDE_KEY, plan);
    } catch {
      // ignore
    }
  }, []);

  const setDevRole = useCallback((role: UserRole | null) => {
    setDevRoleOverrideState(role);
    try {
      if (role) localStorage.setItem(DEV_ROLE_OVERRIDE_KEY, role);
      else localStorage.removeItem(DEV_ROLE_OVERRIDE_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Inicialização: tenta restaurar a sessão a partir do refresh token salvo.
  // Se não houver token, o app permanece como visitante (uso sem login).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await loadRefreshToken();
        if (stored) {
          const session = await refreshSession(stored);
          if (!cancelled) await applySession(session);
          return;
        }
        if (!cancelled) setStatus("unauthenticated");
      } catch {
        if (!cancelled) setStatus("unauthenticated");
      }
    })();
    return () => {
      cancelled = true;
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, [applySession]);

  const effectivePlan: UserPlan = useMemo(() => {
    if (isDev && devPlanOverride) return devPlanOverride;
    return user?.plan ?? "Free";
  }, [devPlanOverride, user?.plan]);

  const effectiveRole: UserRole | null = useMemo(() => {
    if (isDev && devRoleOverride) return devRoleOverride;
    return user?.role ?? null;
  }, [devRoleOverride, user?.role]);

  const value: AuthState = useMemo(
    () => ({
      status,
      user,
      effectivePlan,
      role: effectiveRole,
      login,
      loginWithCode,
      logout,
      refresh,
      setDevPlan,
      devPlanOverride,
      setDevRole,
      devRoleOverride,
    }),
    [
      status,
      user,
      effectivePlan,
      effectiveRole,
      login,
      loginWithCode,
      logout,
      refresh,
      setDevPlan,
      devPlanOverride,
      setDevRole,
      devRoleOverride,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return ctx;
}
