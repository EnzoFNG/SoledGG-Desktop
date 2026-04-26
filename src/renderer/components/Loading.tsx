import { Loader2 } from "lucide-react";

export default function Loading({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Loader2 className="w-7 h-7 animate-spin" style={{ color: "var(--red-500)" }} />
      <p
        style={{
          fontWeight: 600,
          fontSize: 10,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "var(--neutral-600)",
          fontFamily: "var(--font-body)",
        }}
      >
        {label}
      </p>
    </div>
  );
}
