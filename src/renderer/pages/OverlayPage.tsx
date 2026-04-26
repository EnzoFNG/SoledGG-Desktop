import { useMemo, useState } from "react";
import { Monitor, Zap } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import Card, { Pill } from "../components/Card";
import Tabs from "../components/Controls";
import OverlayShell, {
  type OverlayShellTip,
} from "../components/overlay/OverlayShell";

type OverlayKind = "free" | "premium";

type ScenarioId =
  | "champ-select"
  | "level-1"
  | "level-6"
  | "behind"
  | "ahead"
  | "late";

interface Scenario {
  id: ScenarioId;
  label: string;
  statusColor: "green" | "amber" | "gray";
  statusBadge?: string;
  preGameTips?: OverlayShellTip[];
  activeTip?: OverlayShellTip | null;
  emptyMessage?: string;
}

const PRE_GAME_TIPS: OverlayShellTip[] = [
  { text: "Jogue safe no early — Zed escala com kills.", trigger: "champ-select" },
  { text: "Abuse do range no nível 1-2 antes do W dele.", trigger: "champ-select" },
  { text: "Compre Doran's Ring + 2 poções, foque last hit.", trigger: "champ-select" },
];

const SCENARIOS: Scenario[] = [
  {
    id: "champ-select",
    label: "Champion Select",
    statusColor: "amber",
    statusBadge: "Champion Select",
    preGameTips: PRE_GAME_TIPS,
  },
  {
    id: "level-1",
    label: "Nível 1",
    statusColor: "green",
    statusBadge: "Lvl 1 · 00:42",
    preGameTips: PRE_GAME_TIPS,
    activeTip: {
      level: 1,
      phase: "Early",
      trigger: "level-up",
      text: "Foque last hit. Não tome trade desnecessário no nível 1.",
    },
  },
  {
    id: "level-6",
    label: "Nível 6",
    statusColor: "green",
    statusBadge: "Lvl 6 · 09:12",
    activeTip: {
      level: 6,
      phase: "Early",
      trigger: "level-up",
      text: "ULT disponível. Use Charm + R + Q para garantir kill se ele blastar W primeiro.",
    },
  },
  {
    id: "behind",
    label: "Atrás em gold",
    statusColor: "green",
    statusBadge: "Lvl 8 · 14:30 · -1.2k g",
    activeTip: {
      level: 8,
      phase: "Mid",
      trigger: "gold-behind",
      text: "Recue para a torre, peça gank e farme safe. Evite duelo direto até completar Lost Chapter.",
    },
  },
  {
    id: "ahead",
    label: "À frente",
    statusColor: "green",
    statusBadge: "Lvl 11 · 18:05 · +1.5k g",
    activeTip: {
      level: 11,
      phase: "Mid",
      trigger: "gold-ahead",
      text: "Pressione lateral e force o all-in: seu spike de itens supera o dele agora.",
    },
  },
  {
    id: "late",
    label: "Late game",
    statusColor: "green",
    statusBadge: "Lvl 16 · 28:40",
    activeTip: {
      level: 16,
      phase: "Teamfight",
      trigger: "level-up",
      text: "Procure picks com R em alvo prioritário. Não inicie sem visão de baron.",
    },
  },
];

export default function OverlayPage() {
  const [kind, setKind] = useState<OverlayKind>("free");
  const [scenarioId, setScenarioId] = useState<ScenarioId>("level-6");

  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId],
  );

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Ferramenta"
        title="Overlay"
        accent="Preview"
        description="Visualize como o overlay será exibido sobre o cliente do jogo durante a partida."
      />

      <SectionDivider />

      <div className="flex flex-wrap items-center gap-4">
        <Tabs<OverlayKind>
          value={kind}
          onChange={setKind}
          options={[
            { id: "free", label: "Overlay Free" },
            { id: "premium", label: "Overlay Premium" },
          ]}
        />

        <div className="flex items-center gap-2">
          <span
            className="label-sentinel"
            style={{ color: "var(--neutral-600)" }}
          >
            Cenário
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SCENARIOS.map((s) => {
              const active = scenarioId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setScenarioId(s.id)}
                  style={{
                    padding: "0 12px",
                    height: 32,
                    fontSize: 11,
                    fontWeight: 700,
                    background: active ? "var(--red-600)" : "var(--neutral-800)",
                    color: active ? "#000" : "var(--neutral-500)",
                    border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Game preview */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: "16/9",
          background:
            "linear-gradient(135deg, rgba(10,10,10,0.95) 0%, rgba(15,15,15,0.95) 100%)",
          border: "1px solid var(--neutral-800)",
          borderRadius: "var(--radius-lg)",
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center opacity-50">
          <div style={{ textAlign: "center", color: "var(--neutral-700)" }}>
            <p className="label-sentinel">Summoner's Rift</p>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-800)",
                marginTop: 4,
              }}
            >
              Ahri vs Zed — Mid Lane
            </p>
          </div>
        </div>

        {/* Render the EXACT same overlay shell used in the live overlay window. */}
        <div
          className="absolute"
          style={{
            top: 24,
            right: 24,
            width: 320,
            maxHeight: "calc(100% - 48px)",
          }}
        >
          <OverlayShell
            embedded
            statusColor={scenario.statusColor}
            statusBadge={scenario.statusBadge}
            matchupLabel="Ahri vs Zed · MID"
            preGameTips={scenario.preGameTips}
            activeTip={scenario.activeTip ?? null}
            emptyMessage={scenario.emptyMessage}
          />
        </div>

        {kind === "premium" && scenario.activeTip && (
          <div
            className="absolute"
            style={{
              top: 24,
              left: 24,
              width: 240,
              background: "rgba(10,12,16,0.92)",
              border: "1px solid rgba(239,68,68,0.45)",
              borderRadius: 6,
              padding: 12,
              color: "#fff",
            }}
          >
            <p
              className="label-sentinel"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              Cooldown · R do Zed
            </p>
            <p style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>
              78s — janela pra trade!
            </p>
          </div>
        )}
      </div>

      <SectionDivider />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Monitor className="w-4 h-4 text-red-500" strokeWidth={1.5} />
            <h3
              style={{
                fontFamily: "var(--font-headline)",
                fontWeight: 700,
                fontSize: 16,
                textTransform: "uppercase",
                color: "#fff",
              }}
            >
              Como funciona
            </h3>
          </div>
          <p style={{ fontSize: 12, color: "var(--neutral-500)", lineHeight: 1.6 }}>
            O overlay aparece sobre o cliente do jogo. Já no Champion Select
            mostra 2-3 dicas resumidas da matchup. Em jogo, atualiza conforme
            seu nível e a diferença de gold.
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-red-500" strokeWidth={1.5} />
              <h3
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 16,
                  textTransform: "uppercase",
                  color: "#fff",
                }}
              >
                Recursos Premium
              </h3>
            </div>
            <Pill tone="red">Premium</Pill>
          </div>
          <ul style={{ fontSize: 12, color: "var(--neutral-500)", lineHeight: 1.8 }}>
            <li>· Timeline de power spikes comparativa</li>
            <li>· Cooldown tracking contextual</li>
            <li>· Análise pós-partida automática</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
