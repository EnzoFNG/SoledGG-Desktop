import { Lightbulb, Minus, Square, Swords, X, Zap } from "lucide-react";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";

export interface OverlayShellTip {
  level?: number;
  phase?: string;
  text: string;
  trigger?: "champ-select" | "level-up" | "gold-behind" | "gold-ahead" | "gold-even" | "item-purchase";
}

export interface OverlayShellMatchup {
  ally: string;
  allyRole?: string;
  enemy?: string;
  enemyRole?: string;
}

export interface OverlayShellProps {
  /** Status indicator color (green = in game, amber = client only, gray = idle). */
  statusColor: "green" | "amber" | "gray";
  /** Topbar status label, e.g. "Lvl 6 · 12:34" or "Champion Select". */
  statusBadge?: string;
  /** Backwards-compatible matchup label (deprecated, use `matchup`). */
  matchupLabel?: string;
  /** Structured matchup (renders ally + Swords icon + enemy). */
  matchup?: OverlayShellMatchup | null;
  /** Active fast tip (single, accent-styled). */
  activeTip?: OverlayShellTip | null;
  /** Pre-game / champion select micro-tips (2-3 short bullets). */
  preGameTips?: OverlayShellTip[];
  /** Optional placeholder line shown when there is no tip. */
  emptyMessage?: string;
  /** Optional action slot (rendered below the body, e.g. matchup picker). */
  actionSlot?: ReactNode;
  /** Window-only handlers — omit in preview. */
  onClose?: () => void;
  onToggleCollapse?: () => void;
  collapsed?: boolean;
  onHeaderMouseDown?: MouseEventHandler<HTMLDivElement>;
  onMouseEnter?: MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: MouseEventHandler<HTMLDivElement>;
  /** When true, disables OS-window styling (used by the preview). */
  embedded?: boolean;
}

const dotColorMap: Record<OverlayShellProps["statusColor"], string> = {
  green: "#22C55E",
  amber: "#F59E0B",
  gray: "#525252",
};

const iconBtnStyle: CSSProperties = {
  background: "transparent",
  border: "none",
  color: "rgba(255,255,255,0.55)",
  cursor: "pointer",
  padding: 2,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default function OverlayShell({
  statusColor,
  statusBadge,
  matchupLabel,
  matchup,
  activeTip,
  preGameTips,
  emptyMessage,
  actionSlot,
  onClose,
  onToggleCollapse,
  collapsed = false,
  onHeaderMouseDown,
  onMouseEnter,
  onMouseLeave,
  embedded = false,
}: OverlayShellProps) {
  const wrapperStyle: CSSProperties = embedded
    ? {
        background: "rgba(10,12,16,0.92)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 6,
        color: "#fff",
        fontFamily: "var(--font-body)",
        overflow: "hidden",
        boxShadow: "0 2px 10px rgba(0,0,0,0.45)",
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }
    : {
        background: "rgba(10,12,16,0.55)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 6,
        color: "#fff",
        fontFamily: "var(--font-body)",
        overflow: "hidden",
        boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      };

  return (
    <div
      style={wrapperStyle}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div
        onMouseDown={onHeaderMouseDown}
        className="flex items-center justify-between px-2 select-none"
        style={{
          height: 28,
          background: "rgba(0,0,0,0.25)",
          borderBottom: collapsed
            ? "none"
            : "1px solid rgba(255,255,255,0.05)",
          cursor: onHeaderMouseDown ? "move" : "default",
          flexShrink: 0,
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ background: dotColorMap[statusColor] }}
          />
          <span
            style={{
              fontFamily: "var(--font-headline)",
              fontWeight: 700,
              fontSize: 9,
              letterSpacing: "0.18em",
              color: "rgba(239,68,68,0.85)",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            soled.gg
          </span>
          {statusBadge && (
            <span
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,0.55)",
                marginLeft: 4,
                whiteSpace: "nowrap",
              }}
            >
              {statusBadge}
            </span>
          )}
        </div>
        <div
          className="flex items-center gap-0.5"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expandir" : "Minimizar"}
              title={collapsed ? "Expandir" : "Minimizar"}
              style={iconBtnStyle}
            >
              {collapsed ? (
                <Square className="w-2.5 h-2.5" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Fechar overlay"
              title="Fechar"
              style={iconBtnStyle}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div className="flex-1 overflow-auto p-2 space-y-2">
          <BodyContent
            statusColor={statusColor}
            matchupLabel={matchupLabel}
            matchup={matchup}
            activeTip={activeTip}
            preGameTips={preGameTips}
            emptyMessage={emptyMessage}
          />
          {actionSlot}
        </div>
      )}
    </div>
  );
}

function BodyContent({
  statusColor,
  matchupLabel,
  matchup,
  activeTip,
  preGameTips,
  emptyMessage,
}: Pick<
  OverlayShellProps,
  "statusColor" | "matchupLabel" | "matchup" | "activeTip" | "preGameTips" | "emptyMessage"
>): ReactNode {
  // Idle (no client) — center placeholder.
  if (statusColor === "gray") {
    return (
      <div
        className="text-center py-4"
        style={{ color: "rgba(255,255,255,0.5)", fontSize: 10 }}
      >
        {emptyMessage ?? "Aguardando o cliente..."}
      </div>
    );
  }

  return (
    <>
      {matchup ? (
        <div
          className="flex items-center gap-1.5 flex-wrap"
          style={{
            fontSize: 10.5,
            color: "rgba(255,255,255,0.85)",
            letterSpacing: "0.04em",
          }}
        >
          <span style={{ fontWeight: 600 }}>{matchup.ally}</span>
          {matchup.allyRole && (
            <span style={{ color: "rgba(255,255,255,0.55)" }}>
              · {matchup.allyRole.toUpperCase()}
            </span>
          )}
          <Swords
            className="w-3 h-3"
            strokeWidth={2}
            style={{ color: "rgba(239,68,68,0.85)", margin: "0 2px" }}
          />
          {matchup.enemy ? (
            <>
              <span style={{ fontWeight: 600 }}>{matchup.enemy}</span>
              {matchup.enemyRole && (
                <span style={{ color: "rgba(255,255,255,0.55)" }}>
                  · {matchup.enemyRole.toUpperCase()}
                </span>
              )}
            </>
          ) : (
            <span style={{ color: "rgba(255,255,255,0.45)", fontStyle: "italic" }}>
              inimigo desconhecido
            </span>
          )}
        </div>
      ) : (
        matchupLabel && (
          <div
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.55)",
              letterSpacing: "0.05em",
            }}
          >
            {matchupLabel}
          </div>
        )
      )}

      {preGameTips && preGameTips.length > 0 && (
        <div
          className="px-2 py-2"
          style={{
            background: "rgba(34,197,94,0.10)",
            border: "1px solid rgba(34,197,94,0.45)",
            borderRadius: 4,
          }}
        >
          <div
            className="flex items-center gap-1 mb-1"
            style={{
              color: "#86EFAC",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <Lightbulb className="w-2.5 h-2.5" strokeWidth={2} />
            Champion Select · Dicas rápidas
          </div>
          <ul
            style={{
              fontSize: 10.5,
              color: "rgba(255,255,255,0.92)",
              lineHeight: 1.45,
              paddingLeft: 12,
              listStyle: "disc",
            }}
          >
            {preGameTips.slice(0, 3).map((t, i) => (
              <li key={i} style={{ marginBottom: 2 }}>
                {t.text}
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTip && (
        <div
          className="px-2 py-2"
          style={{
            background:
              activeTip.trigger === "gold-behind"
                ? "rgba(220,38,38,0.18)"
                : activeTip.trigger === "gold-ahead"
                  ? "rgba(34,197,94,0.14)"
                  : activeTip.trigger === "item-purchase"
                    ? "rgba(59,130,246,0.16)"
                    : "rgba(220,38,38,0.18)",
            border:
              activeTip.trigger === "gold-behind"
                ? "1px solid rgba(220,38,38,0.55)"
                : activeTip.trigger === "gold-ahead"
                  ? "1px solid rgba(34,197,94,0.55)"
                  : activeTip.trigger === "item-purchase"
                    ? "1px solid rgba(59,130,246,0.55)"
                    : "1px solid rgba(220,38,38,0.55)",
            borderRadius: 4,
          }}
        >
          <div
            className="flex items-center gap-1 mb-1"
            style={{
              color:
                activeTip.trigger === "gold-ahead"
                  ? "#86EFAC"
                  : activeTip.trigger === "item-purchase"
                    ? "#93C5FD"
                    : "#FCA5A5",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <Zap className="w-2.5 h-2.5" strokeWidth={2} />
            {activeTip.level !== undefined ? `Level ${activeTip.level}` : "Dica"}
            {activeTip.phase ? ` · ${activeTip.phase}` : ""}
            {activeTip.trigger === "gold-behind"
              ? " · Atrás em gold"
              : activeTip.trigger === "gold-ahead"
                ? " · À frente"
                : activeTip.trigger === "item-purchase"
                  ? " · Novo item"
                  : ""}
          </div>
          <p
            style={{
              fontSize: 10.5,
              color: "rgba(255,255,255,0.92)",
              lineHeight: 1.4,
            }}
          >
            {activeTip.text}
          </p>
        </div>
      )}

      {!activeTip && (!preGameTips || preGameTips.length === 0) && emptyMessage && (
        <div
          className="px-2 py-1.5"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 4,
          }}
        >
          <div
            className="flex items-center gap-1 mb-1"
            style={{
              color: "rgba(239,68,68,0.85)",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <Lightbulb className="w-2.5 h-2.5" strokeWidth={1.5} />
            Soled.GG
          </div>
          <p
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.6)",
              lineHeight: 1.4,
            }}
          >
            {emptyMessage}
          </p>
        </div>
      )}
    </>
  );
}
