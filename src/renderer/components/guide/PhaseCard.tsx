import { AlertTriangle, Lightbulb, Package, Swords } from "lucide-react";
import { PHASE_CONFIG } from "../../lib/champions";
import type { GuidePhase } from "../../lib/guides";

interface Props {
  phase: GuidePhase;
  isBotLane?: boolean;
}

const sectionTitleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  fontFamily: "var(--font-body)",
};

export default function PhaseCard({ phase, isBotLane = false }: Props) {
  const cfg = PHASE_CONFIG[phase.id];
  const accent = cfg?.color ?? "var(--red-500)";

  return (
    <div
      style={{
        background: "var(--neutral-800)",
        border: "1px solid var(--neutral-700)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 2, background: accent }} />
      <div className="flex items-center gap-3 px-5 pt-4 pb-3">
        <span
          style={{
            padding: "3px 10px",
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontFamily: "var(--font-body)",
            color: accent,
            background: `${accent}22`,
            border: `1px solid ${accent}55`,
            borderRadius: "var(--radius-full)",
          }}
        >
          {cfg?.label ?? phase.id}
        </span>
      </div>

      <div className="px-5 pb-5 space-y-4">
        {phase.description && (
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.6,
              color: "var(--neutral-400)",
              fontFamily: "var(--font-body)",
            }}
          >
            {phase.description}
          </p>
        )}

        {phase.key_points?.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2" style={sectionTitleStyle}>
              <Lightbulb width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
              Pontos-chave
            </div>
            <ul className="space-y-1.5 ml-5">
              {phase.key_points.map((point, i) => (
                <li
                  key={i}
                  className="list-disc"
                  style={{
                    fontSize: 13,
                    color: "var(--neutral-400)",
                    lineHeight: 1.5,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {phase.common_mistakes?.length > 0 && (
          <div
            className="space-y-2 p-3"
            style={{ background: "rgba(229,6,47,0.06)", borderLeft: "2px solid var(--red-700)" }}
          >
            <div
              className="flex items-center gap-2"
              style={{ ...sectionTitleStyle, color: "var(--red-500)" }}
            >
              <AlertTriangle width={14} height={14} strokeWidth={1.5} />
              Erros Comuns
            </div>
            <ul className="space-y-1.5 ml-5">
              {phase.common_mistakes.map((mistake, i) => (
                <li
                  key={i}
                  className="list-disc"
                  style={{
                    fontSize: 13,
                    color: "var(--red-400)",
                    lineHeight: 1.5,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {mistake}
                </li>
              ))}
            </ul>
          </div>
        )}

        {phase.combo_sequence && (
          <div
            className="p-3"
            style={{ background: "var(--neutral-950)", borderLeft: "2px solid var(--neutral-700)" }}
          >
            <div className="flex items-center gap-2 mb-1.5" style={sectionTitleStyle}>
              <Swords width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
              Combo-chave
            </div>
            <p
              style={{
                fontSize: 13,
                color: "var(--red-400)",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
              }}
            >
              {phase.combo_sequence}
            </p>
          </div>
        )}

        {isBotLane && (phase.adc_focus || phase.support_focus) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {phase.adc_focus && (
              <div
                className="p-3"
                style={{ background: "rgba(59,130,246,0.05)", borderLeft: "2px solid rgba(59,130,246,0.3)" }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#60A5FA",
                    marginBottom: 4,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  Foco do ADC
                </div>
                <p style={{ fontSize: 13, color: "var(--neutral-400)", fontFamily: "var(--font-body)" }}>
                  {phase.adc_focus}
                </p>
              </div>
            )}
            {phase.support_focus && (
              <div
                className="p-3"
                style={{ background: "rgba(34,197,94,0.05)", borderLeft: "2px solid rgba(34,197,94,0.3)" }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#4ADE80",
                    marginBottom: 4,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  Foco do Suporte
                </div>
                <p style={{ fontSize: 13, color: "var(--neutral-400)", fontFamily: "var(--font-body)" }}>
                  {phase.support_focus}
                </p>
              </div>
            )}
          </div>
        )}

        {phase.item_tip && (
          <div className="flex items-start gap-2">
            <Package
              width={14}
              height={14}
              className="mt-0.5 shrink-0"
              style={{ color: "var(--red-500)" }}
              strokeWidth={1.5}
            />
            <span style={{ fontSize: 13, color: "var(--neutral-400)", fontFamily: "var(--font-body)" }}>
              {phase.item_tip}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
