import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { PHASE_CONFIG, type PhaseId } from "../../lib/champions";
import type { Guide } from "../../lib/guides";
import MatchupHeader from "./MatchupHeader";
import PhaseTimeline from "./PhaseTimeline";
import PhaseCard from "./PhaseCard";
import MasterySection from "./MasterySection";
import FavoriteButton from "./FavoriteButton";
import BuildAndRunes from "./BuildAndRunes";

interface Props {
  guide: Guide;
  isBotLane?: boolean;
  onBack: () => void;
}

export default function GuideDetail({ guide, isBotLane = false, onBack }: Props) {
  const [activePhase, setActivePhase] = useState<PhaseId | null>(null);

  const sortedPhases = useMemo(
    () =>
      [...guide.phases].sort(
        (a, b) => (PHASE_CONFIG[a.id]?.order ?? 99) - (PHASE_CONFIG[b.id]?.order ?? 99),
      ),
    [guide.phases],
  );

  const filteredPhases = activePhase
    ? sortedPhases.filter((p) => p.id === activePhase)
    : sortedPhases;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2"
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--neutral-500)",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontFamily: "var(--font-body)",
            padding: "8px 0",
          }}
        >
          <ArrowLeft width={16} height={16} strokeWidth={1.5} />
          Voltar
        </button>
        <FavoriteButton guideId={guide.id} />
      </div>

      <div style={{ height: 1, background: "var(--neutral-800)" }} />

      <MatchupHeader guide={guide} isBotLane={isBotLane} />

      {sortedPhases.length > 0 && (
        <PhaseTimeline
          phases={sortedPhases}
          activePhase={activePhase}
          onPhaseSelect={(p) => setActivePhase(activePhase === p ? null : p)}
        />
      )}

      {!isBotLane && guide.mastery && guide.mastery.length > 0 && (
        <MasterySection championId={guide.championId} sections={guide.mastery} />
      )}
       
      <BuildAndRunes build={guide.build} runes={guide.runes} />

      <div className="space-y-3">
        {filteredPhases.map((phase) => (
          <PhaseCard key={phase.id} phase={phase} isBotLane={isBotLane} />
        ))}
      </div>
    </div>
  );
}
