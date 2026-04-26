import type { ReactNode } from "react";

interface TabsProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: ReadonlyArray<{ id: T; label: string }>;
}

export default function Tabs<T extends string>({
  value,
  onChange,
  options,
}: TabsProps<T>) {
  return (
    <div
      className="inline-flex gap-1 p-1"
      style={{
        background: "var(--neutral-950)",
        border: "1px solid var(--neutral-800)",
        borderRadius: "var(--radius-sm)",
      }}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className="transition-all duration-150"
            style={{
              padding: "8px 16px",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontFamily: "var(--font-body)",
              background: active ? "var(--red-600)" : "transparent",
              color: active ? "#000" : "var(--neutral-500)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              cursor: "pointer",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  type?: "button" | "submit";
}

export function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  type = "button",
}: ButtonProps) {
  const palette =
    variant === "primary"
      ? { bg: "var(--red-600)", color: "#000", hover: "var(--red-500)" }
      : { bg: "var(--neutral-700)", color: "var(--neutral-300)", hover: "var(--neutral-600)" };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 18px",
        background: palette.bg,
        color: palette.color,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: "var(--font-body)",
        border: "none",
        borderRadius: "var(--radius-md)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        transition: "all 150ms",
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = palette.hover;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = palette.bg;
      }}
    >
      {children}
    </button>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  type = "text",
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
}) {
  return (
    <label className="block">
      <span
        className="label-sentinel block mb-2"
        style={{ color: "var(--neutral-600)" }}
      >
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          width: "100%",
          background: disabled ? "var(--neutral-900)" : "var(--neutral-950)",
          border: "1px solid var(--neutral-700)",
          color: disabled ? "var(--neutral-500)" : "#fff",
          fontFamily: "var(--font-body)",
          fontSize: 13,
          padding: "10px 12px",
          borderRadius: "var(--radius-sm)",
          outline: "none",
        }}
      />
    </label>
  );
}
