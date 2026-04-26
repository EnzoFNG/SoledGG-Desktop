import { PHASE_CONFIG, type PhaseId } from "../../lib/champions";
import type { GuidePhase } from "../../lib/guides";

interface Props {
  phases: GuidePhase[];
  activePhase: PhaseId | null;
  onPhaseSelect: (id: PhaseId) => void;
}

export default function PhaseTimeline({ phases, activePhase, onPhaseSelect }: Props) {
  const available = (Object.values(PHASE_CONFIG) as Array<typeof PHASE_CONFIG[PhaseId]>)
    .filter((cfg) => phases.some((p) => p.id === cfg.id))
    .sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-wrap gap-2">
      {available.map((cfg) => {
        const isActive = activePhase === cfg.id;
        return (
          <button
            key={cfg.id}
            type="button"
            onClick={() => onPhaseSelect(cfg.id)}
            style={{
              padding: "6px 14px",
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontFamily: "var(--font-body)",
              background: isActive ? cfg.color : "var(--neutral-800)",
              color: isActive ? "#000" : "var(--neutral-500)",
              border: `1px solid ${isActive ? cfg.color : "var(--neutral-700)"}`,
              borderRadius: "var(--radius-full)",
              cursor: "pointer",
              transition: "all 150ms",
            }}
          >
            {cfg.label}
          </button>
        );
      })}
    </div>
  );
}
