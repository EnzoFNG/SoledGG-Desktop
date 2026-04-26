import { Gamepad2, Monitor, Wifi, WifiOff } from "lucide-react";
import { useGameStatus } from "../hooks/useGameStatus";

export default function Footer() {
  const status = useGameStatus();

  const toggleOverlay = async () => {
    const api = (window as any)?.soledgg?.overlay;
    if (api?.toggle) await api.toggle();
  };

  let label = "Cliente não detectado";
  let dotColor = "var(--neutral-600)";
  let textColor = "var(--neutral-500)";
  let Icon = WifiOff;

  if (status.inGame) {
    Icon = Gamepad2;
    dotColor = "#22C55E";
    textColor = "#22C55E";
    const champ = status.championName ? ` · ${status.championName}` : "";
    const mode = status.gameMode ? ` (${status.gameMode})` : "";
    label = `Em partida${champ}${mode}`;
  } else if (status.clientRunning) {
    Icon = Wifi;
    dotColor = "#F59E0B";
    textColor = "#F59E0B";
    label = "Cliente detectado";
  }

  return (
    <footer
      className="flex items-center justify-between px-6 h-8 border-t border-neutral-800 shrink-0"
      style={{ background: "var(--neutral-950)" }}
    >
      <div className="flex items-center gap-2">
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: dotColor }}
        />
        <Icon
          className="w-3 h-3"
          strokeWidth={1.5}
          style={{ color: textColor }}
        />
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 600,
            fontSize: 10,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: textColor,
          }}
        >
          {label}
        </span>
      </div>

      <button
        onClick={toggleOverlay}
        className="flex items-center gap-1.5 transition-colors"
        title="Alternar overlay (Ctrl+Shift+O)"
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "var(--neutral-500)",
          fontFamily: "var(--font-body)",
          fontWeight: 600,
          fontSize: 10,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          padding: "4px 8px",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
        onMouseLeave={(e) =>
          (e.currentTarget.style.color = "var(--neutral-500)")
        }
      >
        <Monitor className="w-3 h-3" strokeWidth={1.5} />
        Overlay (Ctrl+Shift+O)
      </button>
    </footer>
  );
}
