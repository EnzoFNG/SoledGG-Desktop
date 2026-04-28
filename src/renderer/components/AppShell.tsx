import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  Crown,
  Home,
  LogIn,
  LogOut,
  Monitor,
  Settings,
  Shield,
  Swords,
  User,
  Users,
} from "lucide-react";
import Logo from "./Logo";
import TitleBar from "./TitleBar";
import LanguageSwitcher from "./LanguageSwitcher";
import Footer from "./Footer";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { path: "/", label: "Início", icon: Home, role: null as null | "Admin" | "Expert" },
  { path: "/solo-lane", label: "Solo Lane", icon: Swords, role: null },
  { path: "/bot-lane", label: "Bot Lane", icon: Users, role: null },
  { path: "/guides", label: "Guias", icon: BookOpen, role: null },
  { path: "/overlay", label: "Overlay", icon: Monitor, role: null },
  { path: "/post-game", label: "Análise", icon: BarChart3, role: null },
  { path: "/admin", label: "Admin", icon: Shield, role: "Admin" as const },
  { path: "/preferences", label: "Preferências", icon: Settings, role: null },
  { path: "/subscription", label: "Assinatura", icon: Crown, role: null },
] as const;

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, role, effectivePlan, status, logout } = useAuth();

  // Overlay window uses standalone layout (no shell chrome).
  if (location.pathname.startsWith("/overlay-window")) {
    return <>{children}</>;
  }

  const isAuthenticated = status === "authenticated";
  const firstName = isAuthenticated
    ? user?.username ?? user?.summonerName ?? "Invocador"
    : "Visitante";
  const planLabel = effectivePlan === "Premium" ? "PREMIUM" : "FREE";
  const roleLabel = isAuthenticated ? role ?? "MEMBER" : "GUEST";

  return (
    <div
      className="h-screen w-screen flex flex-col bg-neutral-900 text-white overflow-hidden"
      style={{ fontFamily: "var(--font-body)" }}
    >
      <TitleBar />
      <div className="flex-1 min-h-0 flex">
      {/* Sidebar */}
      <aside
        className={`flex flex-col shrink-0 border-r border-neutral-800 py-5 z-40 transition-all duration-300 ${
          collapsed ? "w-14 items-center" : "w-52"
        }`}
        style={{ background: "var(--neutral-950)" }}
      >
        {/* Brand */}
        <div
          className={`flex items-center mb-6 ${
            collapsed ? "justify-center px-0" : "px-4 justify-between"
          }`}
        >
          {!collapsed ? (
            <>
              <button
                onClick={() => setCollapsed(true)}
                className="flex items-center gap-2.5"
                aria-label="Recolher menu"
                title="Recolher menu"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <Logo className="w-7 h-7 text-red-500" />
                <div className="leading-none">
                  <span
                    className="brand-mark"
                    style={{ fontSize: 18, color: "#fff" }}
                  >
                    soled
                  </span>
                  <span
                    className="brand-mark"
                    style={{ fontSize: 18, color: "var(--red-500)" }}
                  >
                    .gg
                  </span>
                </div>
              </button>
            </>
          ) : (
            <button
              onClick={() => setCollapsed(false)}
              aria-label="Expandir menu"
              title="Expandir menu"
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            >
              <Logo className="w-7 h-7 text-red-500" />
            </button>
          )}
        </div>

        {/* Red accent line */}
        <div
          className={`h-px mb-4 ${collapsed ? "w-8" : "mx-4"}`}
          style={{ background: "var(--red-600)" }}
        />

        {/* Nav */}
        <nav
          className={`flex flex-col gap-0.5 flex-1 ${
            collapsed ? "items-center px-0 w-full" : "px-2"
          }`}
        >
          {NAV_ITEMS.filter((i) => !i.role || i.role === role).map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={`group flex items-center gap-3 py-2.5 transition-all duration-150 relative
                  ${collapsed ? "w-10 h-10 justify-center px-0" : "px-3 w-full"}
                  ${isActive ? "text-white" : "text-neutral-500 hover:text-white"}`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-0 bottom-0 w-0.5"
                    style={{ background: "var(--red-500)" }}
                  />
                )}
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                {!collapsed && (
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      fontWeight: 600,
                      fontSize: 11,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div
          className={`h-px mb-4 ${collapsed ? "w-8" : "mx-4"}`}
          style={{ background: "var(--neutral-800)" }}
        />

        {/* Profile */}
        <div
          className={`flex flex-col gap-1 ${
            collapsed ? "items-center px-0" : "px-2"
          }`}
        >
          {collapsed ? (
            <button
              onClick={() => setCollapsed(false)}
              title="Expandir"
              className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:text-white transition-colors"
              aria-label="Expandir menu"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-full flex items-center gap-2.5 px-3 py-2.5 text-neutral-500">
              <div className="w-6 h-6 flex items-center justify-center shrink-0 border border-neutral-700 rounded-full">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left leading-tight min-w-0 flex-1">
                <p
                  className="text-white truncate"
                  style={{
                    fontWeight: 600,
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {firstName}
                </p>
                <p className="text-neutral-600 truncate" style={{ fontSize: 10 }}>
                  {roleLabel.toLowerCase()} · desktop
                </p>
              </div>
              <span
                style={{
                  display: "inline-block",
                  padding: "2px 8px",
                  background:
                    effectivePlan === "Premium"
                      ? "var(--red-600)"
                      : "var(--neutral-700)",
                  color:
                    effectivePlan === "Premium" ? "#fff" : "var(--neutral-400)",
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-body)",
                }}
              >
                {planLabel}
              </span>
            </div>
          )}
          {!collapsed && (
            isAuthenticated ? (
              <button
                onClick={() => {
                  logout().catch(() => undefined);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-neutral-500 hover:text-white transition-colors"
                title="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  Sair
                </span>
              </button>
            ) : (
              <Link
                to="/auth/login"
                className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-neutral-500 hover:text-white transition-colors"
                title="Entrar"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  Entrar
                </span>
              </Link>
            )
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top header */}
        <div
          className="flex items-center justify-between px-8 h-14 border-b border-neutral-800 shrink-0 app-drag"
          style={{ background: "rgba(10,10,10,0.8)" }}
        >
          <div className="flex items-center gap-3 no-drag">
            <span
              className="text-neutral-600"
              style={{
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Bem-vindo,
            </span>
            <span
              style={{
                color: "var(--red-500)",
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              {firstName}
            </span>
          </div>
          <div className="flex items-center gap-4 no-drag">
            <div className="flex items-center gap-1.5">
              <span
                className="live-dot w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--red-500)" }}
              />
              <span
                className="text-neutral-600"
                style={{
                  fontWeight: 600,
                  fontSize: 10,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                }}
              >
                Beta
              </span>
            </div>
            <span
              className="text-neutral-700"
              style={{
                fontWeight: 600,
                fontSize: 10,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
              }}
            >
              ·
            </span>
            <LanguageSwitcher />
          </div>
        </div>

        {/* Marquee */}
        <div
          className="overflow-hidden border-b border-neutral-800/50 shrink-0"
          style={{ background: "var(--neutral-950)", height: 28 }}
        >
          <div
            className="marquee-track flex whitespace-nowrap h-full items-center"
            style={{ width: "max-content" }}
          >
            {Array(8)
              .fill("SOLED.GG × LEAGUE OF LEGENDS × MATCHUP GUIDES × DESKTOP × ")
              .map((t, i) => (
                <span
                  key={i}
                  className="mx-6"
                  style={{
                    fontFamily: "var(--font-headline)",
                    fontWeight: 600,
                    fontSize: 11,
                    letterSpacing: "0.15em",
                    color: "var(--neutral-700)",
                  }}
                >
                  {t}
                </span>
              ))}
          </div>
        </div>

        <main className="flex-1 overflow-auto">
          <div className="max-w-5xl mx-auto px-8 py-10 animate-fade-in">{children}</div>
        </main>
      </div>
      </div>
      <Footer />
    </div>
  );
}
