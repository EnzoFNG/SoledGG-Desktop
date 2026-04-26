interface SectionDividerProps {
  variant?: "neutral" | "red";
}

export default function SectionDivider({ variant = "neutral" }: SectionDividerProps) {
  return (
    <div
      style={{
        height: 1,
        background:
          variant === "red" ? "var(--red-900)" : "var(--neutral-800)",
      }}
    />
  );
}
