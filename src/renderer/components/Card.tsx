import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  variant?: "raised" | "sunken";
}

export default function Card({
  children,
  className = "",
  padded = true,
  variant = "raised",
}: CardProps) {
  const styles =
    variant === "raised"
      ? {
          background: "var(--neutral-800)",
          border: "1px solid var(--neutral-700)",
        }
      : {
          background: "var(--neutral-950)",
          border: "1px solid var(--neutral-800)",
        };

  return (
    <div
      className={`${padded ? "p-5" : ""} ${className}`}
      style={{ ...styles, borderRadius: "var(--radius-lg)" }}
    >
      {children}
    </div>
  );
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="text-center py-16 space-y-4">
      {icon && (
        <div
          className="w-16 h-16 flex items-center justify-center mx-auto"
          style={{
            background: "var(--neutral-800)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-lg)",
          }}
        >
          {icon}
        </div>
      )}
      <h3
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 22,
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        {title}
      </h3>
      {description && (
        <p
          style={{
            fontSize: 13,
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
            maxWidth: 400,
            margin: "0 auto",
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "red" | "muted";
}) {
  const palette = {
    neutral: { bg: "var(--neutral-700)", color: "var(--neutral-300)" },
    red: { bg: "var(--red-600)", color: "#000" },
    muted: { bg: "transparent", color: "var(--neutral-500)" },
  }[tone];

  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 8px",
        background: palette.bg,
        color: palette.color,
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: "var(--font-body)",
        border: tone === "muted" ? "1px solid var(--neutral-700)" : "none",
      }}
    >
      {children}
    </span>
  );
}
