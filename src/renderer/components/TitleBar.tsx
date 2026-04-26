import { useEffect, useState } from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";
import Logo from "./Logo";

export default function TitleBar() {
  const api = typeof window !== "undefined" ? window.soledgg?.window : undefined;
  const platform = typeof window !== "undefined" ? window.soledgg?.platform : "web";
  const isMac = platform === "darwin";

  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    api.isMaximized().then((v) => {
      if (!cancelled) setMaximized(v);
    });
    const off = api.onMaximizeChanged(setMaximized);
    return () => {
      cancelled = true;
      off();
    };
  }, [api]);

  const handleToggle = async () => {
    if (!api) return;
    const next = await api.toggleMaximize();
    setMaximized(next);
  };

  return (
    <div
      className="app-drag flex items-center justify-between shrink-0 select-none"
      style={{
        height: 36,
        background: "var(--neutral-950)",
        borderBottom: "1px solid var(--neutral-800)",
        paddingLeft: isMac ? 80 : 12,
        paddingRight: isMac ? 12 : 0,
      }}
    >
      <div className="flex items-center gap-2 no-drag" style={{ pointerEvents: "none" }}>
        <Logo className="w-4 h-4 text-red-500" />
        <span
          className="brand-mark"
          style={{ fontSize: 12, color: "#fff", letterSpacing: "0.04em" }}
        >
          soled<span style={{ color: "var(--red-500)" }}>.gg</span>
        </span>
        <span
          className="ml-2 text-neutral-700"
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Desktop · Beta
        </span>
      </div>

      {!isMac && api && (
        <div className="flex items-center h-full no-drag">
          <WinButton onClick={() => api.minimize()} aria-label="Minimizar">
            <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
          </WinButton>
          <WinButton onClick={handleToggle} aria-label={maximized ? "Restaurar" : "Maximizar"}>
            {maximized ? (
              <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
          </WinButton>
          <WinButton onClick={() => api.close()} danger aria-label="Fechar">
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </WinButton>
        </div>
      )}
    </div>
  );
}

function WinButton({
  children,
  onClick,
  danger,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  "aria-label"?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="h-full flex items-center justify-center text-neutral-500 transition-colors"
      style={{
        width: 46,
        background: "transparent",
        border: "none",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger ? "var(--red-600)" : "var(--neutral-800)";
        e.currentTarget.style.color = "#fff";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = "var(--neutral-500)";
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
