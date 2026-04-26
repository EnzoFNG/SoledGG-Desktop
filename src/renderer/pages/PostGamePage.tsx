import { useState } from "react";
import { Download, Save, TrendingDown, TrendingUp } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import Card, { Pill } from "../components/Card";
import Tabs, { ActionButton } from "../components/Controls";

type Tab = "overview" | "scoreboard" | "timeline" | "insights";

const MATCH = {
  result: "Vitória",
  duration: "28:34",
  mode: "Ranked Solo/Duo",
  date: "Há 2 horas",
  champion: "Ahri",
  kda: { k: 7, d: 1, a: 4 },
  metrics: {
    Dano: { value: 15234, avg: 12456 },
    Ouro: { value: 12850, avg: 11200 },
    "CS / min": { value: 6.2, avg: 5.8 },
    "Visão": { value: 42, avg: 38 },
    "Wards": { value: 18, avg: 15 },
    "Wards Destruídas": { value: 5, avg: 3 },
  } as const,
  scoreboard: [
    { player: "Você", champion: "Ahri", kda: "7/1/4", cs: 178, gold: 12850 },
    { player: "Aliado Top", champion: "Maokai", kda: "1/2/3", cs: 134, gold: 9876 },
    { player: "Aliado Jg", champion: "Lee Sin", kda: "4/3/8", cs: 98, gold: 8234 },
    { player: "Aliado ADC", champion: "Jinx", kda: "5/1/2", cs: 221, gold: 14567 },
    { player: "Aliado Sup", champion: "Thresh", kda: "1/0/12", cs: 42, gold: 8234 },
    { player: "Inimigo Mid", champion: "Zed", kda: "2/4/1", cs: 156, gold: 11234 },
    { player: "Inimigo Jg", champion: "Viego", kda: "1/3/2", cs: 89, gold: 7645 },
    { player: "Inimigo ADC", champion: "Caitlyn", kda: "3/2/1", cs: 198, gold: 13456 },
  ],
  events: [
    { time: "03:21", text: "Você eliminou Zed", icon: "⚔️" },
    { time: "08:45", text: "Primeiro dragão capturado", icon: "🐉" },
    { time: "12:30", text: "Você foi eliminado por Caitlyn", icon: "💀" },
    { time: "15:50", text: "Você eliminou Viego", icon: "⚔️" },
    { time: "22:15", text: "Barão capturado", icon: "👹" },
    { time: "25:40", text: "Você eliminou Zed novamente", icon: "⚔️" },
  ],
  insights: [
    { icon: "⚔️", title: "Early dominado", text: "Aproveitou bem a vantagem de Ahri vs Zed entre os níveis 1-6." },
    { icon: "🎯", title: "Cuidado com Caitlyn", text: "Posicionamento no late expôs a ult dela várias vezes. Use mobilidade entre coberturas." },
    { icon: "💪", title: "Power spike capitalizado", text: "Eliminou o Zed 2x logo após atingir o nível 6 com R." },
  ],
};

export default function PostGamePage() {
  const [tab, setTab] = useState<Tab>("overview");
  const isWin = MATCH.result === "Vitória";
  const resultColor = isWin ? "#22C55E" : "#EF4444";

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Análise"
        title="Análise"
        accent="Pós-Partida"
        description="Resumo da partida com métricas, eventos e pontos de melhoria."
      />

      <SectionDivider />

      {/* Match header */}
      <Card>
        <div className="flex flex-wrap items-center gap-6 justify-between">
          <div className="flex items-center gap-5">
            <div
              style={{
                width: 80,
                height: 80,
                background: isWin ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
                border: `2px solid ${resultColor}`,
                borderRadius: "var(--radius-lg)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: resultColor,
                  textTransform: "uppercase",
                }}
              >
                {MATCH.result}
              </p>
              <p style={{ fontSize: 10, color: "var(--neutral-600)" }}>
                {MATCH.duration}
              </p>
            </div>

            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>
                {MATCH.champion}
              </p>
              <p
                style={{
                  fontSize: 22,
                  fontWeight: 900,
                  color: resultColor,
                  marginTop: 4,
                }}
              >
                {MATCH.kda.k}/{MATCH.kda.d}/{MATCH.kda.a}
              </p>
              <p
                style={{
                  fontSize: 11,
                  color: "var(--neutral-600)",
                  marginTop: 4,
                }}
              >
                {MATCH.mode} · {MATCH.date}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <ActionButton variant="secondary">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              Exportar
            </ActionButton>
            <ActionButton>
              <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
              Salvar como Guia
            </ActionButton>
          </div>
        </div>
      </Card>

      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { id: "overview", label: "Resumo" },
          { id: "scoreboard", label: "Placar" },
          { id: "timeline", label: "Linha do tempo" },
          { id: "insights", label: "Insights" },
        ]}
      />

      {tab === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(MATCH.metrics).map(([key, m]) => {
            const diff = m.value - m.avg;
            const pct = ((diff / m.avg) * 100).toFixed(1);
            const above = diff > 0;
            return (
              <Card key={key}>
                <p
                  className="label-sentinel"
                  style={{ color: "var(--neutral-600)" }}
                >
                  {key}
                </p>
                <div className="flex items-end justify-between mt-2">
                  <p
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: "#fff",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {typeof m.value === "number" && m.value > 100
                      ? m.value.toLocaleString("pt-BR")
                      : m.value}
                  </p>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 10,
                      fontWeight: 700,
                      color: above ? "#22C55E" : "#EF4444",
                    }}
                  >
                    {above ? (
                      <TrendingUp className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" strokeWidth={2} />
                    )}
                    {above ? "+" : ""}
                    {pct}%
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 9,
                    color: "var(--neutral-600)",
                    marginTop: 8,
                  }}
                >
                  Média: {m.avg.toLocaleString("pt-BR")}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "scoreboard" && (
        <Card padded={false}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--neutral-700)" }}>
                  {["Jogador", "Campeão", "KDA", "CS", "Ouro"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "var(--neutral-600)",
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATCH.scoreboard.map((p, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: "1px solid var(--neutral-800)",
                      background:
                        p.player === "Você" ? "rgba(229,6,47,0.05)" : "transparent",
                    }}
                  >
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 12,
                        color: "#fff",
                        fontWeight: p.player === "Você" ? 700 : 400,
                      }}
                    >
                      {p.player}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#fff" }}>
                      {p.champion}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      {p.kda}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#fff" }}>
                      {p.cs}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 12, color: "#fff" }}>
                      {p.gold.toLocaleString("pt-BR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "timeline" && (
        <div className="space-y-2">
          {MATCH.events.map((e, i) => (
            <Card key={i}>
              <div className="flex items-center gap-3">
                <span style={{ fontSize: 22 }}>{e.icon}</span>
                <div className="flex-1">
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
                    {e.text}
                  </p>
                  <p
                    style={{
                      fontSize: 10,
                      color: "var(--neutral-600)",
                      marginTop: 2,
                    }}
                  >
                    {e.time}
                  </p>
                </div>
                <Pill tone="muted">Evento</Pill>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "insights" && (
        <div className="grid gap-3 md:grid-cols-3">
          {MATCH.insights.map((ins, i) => (
            <Card key={i}>
              <div style={{ fontSize: 24 }}>{ins.icon}</div>
              <h3
                className="mt-2"
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 16,
                  letterSpacing: "-0.01em",
                  textTransform: "uppercase",
                  color: "#fff",
                }}
              >
                {ins.title}
              </h3>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--neutral-500)",
                  marginTop: 6,
                  lineHeight: 1.6,
                }}
              >
                {ins.text}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
