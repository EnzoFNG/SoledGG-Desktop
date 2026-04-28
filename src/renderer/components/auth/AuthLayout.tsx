import type { ReactNode } from "react";
import Logo from "../Logo";
import TitleBar from "../TitleBar";
import Footer from "../Footer";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div
      className="h-screen w-screen flex flex-col bg-neutral-900 text-white overflow-hidden"
      style={{ fontFamily: "var(--font-body)" }}
    >
      <TitleBar />
      <div className="flex-1 min-h-0 flex items-center justify-center px-6 py-8 overflow-auto">
        <div
          className="w-full max-w-md flex flex-col gap-6 p-8 border border-neutral-800"
          style={{ background: "var(--neutral-950)" }}
        >
          <div className="flex items-center gap-3">
            <Logo className="w-8 h-8 text-red-500" />
            <div className="leading-none">
              <span className="brand-mark" style={{ fontSize: 20, color: "#fff" }}>
                soled
              </span>
              <span
                className="brand-mark"
                style={{ fontSize: 20, color: "var(--red-500)" }}
              >
                .gg
              </span>
            </div>
          </div>

          <div className="h-px" style={{ background: "var(--red-600)" }} />

          <div className="flex flex-col gap-1">
            <h1
              style={{
                fontFamily: "var(--font-headline)",
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: "0.02em",
              }}
            >
              {title}
            </h1>
            {subtitle ? (
              <p
                className="text-neutral-500"
                style={{
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: "0.05em",
                }}
              >
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4">{children}</div>

          {footer ? (
            <>
              <div className="h-px" style={{ background: "var(--neutral-800)" }} />
              <div
                className="text-neutral-500 text-center"
                style={{ fontSize: 11, letterSpacing: "0.06em" }}
              >
                {footer}
              </div>
            </>
          ) : null}
        </div>
      </div>
      <Footer />
    </div>
  );
}

interface AuthFieldProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}

export function AuthField({ label, htmlFor, children, hint }: AuthFieldProps) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5">
      <span
        className="text-neutral-400"
        style={{
          fontWeight: 600,
          fontSize: 10,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      {children}
      {hint ? (
        <span className="text-neutral-600" style={{ fontSize: 11 }}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export const authInputClass =
  "px-3 py-2.5 bg-neutral-900 border border-neutral-800 text-white outline-none focus:border-red-500 transition-colors";

export const authButtonClass =
  "px-4 py-2.5 font-semibold text-white bg-red-600 hover:bg-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const authSecondaryButtonClass =
  "px-4 py-2.5 font-semibold text-neutral-300 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-colors disabled:opacity-50";

interface AuthErrorProps {
  message: string | null;
}

export function AuthError({ message }: AuthErrorProps) {
  if (!message) return null;
  return (
    <div
      className="px-3 py-2 border border-red-700 bg-red-900/30 text-red-300"
      style={{ fontSize: 12 }}
      role="alert"
    >
      {message}
    </div>
  );
}
