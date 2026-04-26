import { Zap, Clock, Waves } from "lucide-react";
import type { GuideEnemyCooldown, GuidePowerSpike, GuideWaveManagement } from "../../lib/guides";

const sectionTitleStyle: React.CSSProperties = {
  color: "#fff",
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  fontFamily: "var(--font-body)",
};

const cardStyle: React.CSSProperties = {
  background: "var(--neutral-800)",
  border: "1px solid var(--neutral-700)",
  borderRadius: "var(--radius-lg)",
  padding: 16,
};

export function PowerSpikesCard({ spikes }: { spikes: GuidePowerSpike[] }) {
  if (!spikes || spikes.length === 0) return null;

  const ally = spikes.filter((s) => s.side === "ally");
  const enemy = spikes.filter((s) => s.side === "enemy");

  return (
    <div style={cardStyle}>
      <div className="flex items-center gap-2 mb-3" style={sectionTitleStyle}>
        <Zap width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
        Power Spikes
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <SpikeColumn label="Seus picos" color="#4ADE80" entries={ally} />
        <SpikeColumn label="Picos do inimigo" color="#F87171" entries={enemy} />
      </div>
    </div>
  );
}

function SpikeColumn({
  label,
  color,
  entries,
}: {
  label: string;
  color: string;
  entries: GuidePowerSpike[];
}) {
  if (entries.length === 0) return null;
  return (
    <div className="space-y-2">
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color,
        }}
      >
        {label}
      </span>
      <ul className="space-y-1.5">
        {entries.map((s, i) => (
          <li
            key={i}
            style={{
              fontSize: 12,
              color: "var(--neutral-300)",
              lineHeight: 1.5,
              paddingLeft: 8,
              borderLeft: `2px solid ${color}`,
            }}
          >
            <strong style={{ color: "#fff" }}>{s.when}</strong>
            {s.note && <div style={{ color: "var(--neutral-400)" }}>{s.note}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EnemyCooldownsCard({ cooldowns }: { cooldowns: GuideEnemyCooldown[] }) {
  if (!cooldowns || cooldowns.length === 0) return null;
  return (
    <div style={cardStyle}>
      <div className="flex items-center gap-2 mb-3" style={sectionTitleStyle}>
        <Clock width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
        Cooldowns Inimigos
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {cooldowns.map((c, i) => (
          <div
            key={i}
            style={{
              background: "var(--neutral-950)",
              border: "1px solid var(--neutral-800)",
              borderRadius: 6,
              padding: "8px 10px",
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 12 }}>{c.spell}</span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "var(--red-500)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {c.cooldownSeconds}s
              </span>
            </div>
            {c.note && (
              <div style={{ fontSize: 11, color: "var(--neutral-400)", lineHeight: 1.4 }}>
                {c.note}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function WaveManagementCard({ wave }: { wave: GuideWaveManagement }) {
  if (!wave) return null;
  const rows: { label: string; value?: string }[] = [
    { label: "Nível 1", value: wave.level1 },
    { label: "Pré-recall", value: wave.preRecall },
    { label: "Freeze", value: wave.freezeCondition },
    { label: "Crash", value: wave.crashTiming },
  ].filter((r) => !!r.value) as { label: string; value: string }[];

  if (rows.length === 0 && (!wave.notes || wave.notes.length === 0)) return null;

  return (
    <div style={cardStyle}>
      <div className="flex items-center gap-2 mb-3" style={sectionTitleStyle}>
        <Waves width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
        Gerenciamento de Wave
      </div>

      {rows.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
          {rows.map((r) => (
            <div
              key={r.label}
              style={{
                background: "var(--neutral-950)",
                border: "1px solid var(--neutral-800)",
                borderRadius: 6,
                padding: "8px 10px",
              }}
            >
              <span
                style={{
                  display: "block",
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--neutral-500)",
                  marginBottom: 4,
                }}
              >
                {r.label}
              </span>
              <span style={{ fontSize: 12, color: "var(--neutral-300)", lineHeight: 1.5 }}>
                {r.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {wave.notes && wave.notes.length > 0 && (
        <ul className="space-y-1 ml-5">
          {wave.notes.map((n, i) => (
            <li
              key={i}
              className="list-disc"
              style={{
                fontSize: 12,
                color: "var(--neutral-400)",
                lineHeight: 1.5,
              }}
            >
              {n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
