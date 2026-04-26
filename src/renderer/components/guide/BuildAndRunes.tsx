import type { GuideBuild, GuideItem, GuideRune, GuideRunes } from "../../lib/guides";

type MockBuild = GuideBuild;
type MockItem = GuideItem;
type MockRune = GuideRune;
type MockRunes = GuideRunes;

interface Props {
  build?: MockBuild;
  runes?: MockRunes;
}

export default function BuildAndRunes({ build, runes }: Props) {
  if (!build && !runes) return null;

  return (
    <div className="space-y-4">
      <h3
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 14,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        Build & Runas
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Coluna 1: Runas */}
        {runes && (
          <Section
            title="Runas"
            subtitle={
              runes.winRatePct !== undefined
                ? `${runes.winRatePct.toFixed(1)}% WR · ${runes.matches?.toLocaleString("pt-BR") ?? "-"} jogos`
                : undefined
            }
          >
            <RunePage runes={runes} />
          </Section>
        )}

        {/* Coluna 2-3: Build */}
        {build && (
          <div className="lg:col-span-2 space-y-4">
            <Section
              title="Ordem de Build"
              subtitle={
                build.winRatePct !== undefined
                  ? `${build.winRatePct.toFixed(1)}% WR · ${build.matches?.toLocaleString("pt-BR") ?? "-"} jogos`
                  : undefined
              }
            >
              <BuildOrderRow label="Inicio" items={build.starter} />
              <div className="mt-3" />
              <BuildOrderRow
                label="Core"
                items={build.core}
                numbered
              />
              {build.boots && (
                <>
                  <div className="mt-3" />
                  <BuildOrderRow label="Botas" items={[build.boots]} />
                </>
              )}
              {build.situational?.length > 0 && (
                <>
                  <div className="mt-3" />
                  <BuildOrderRow label="Situacional" items={build.situational} />
                </>
              )}
            </Section>

            <Section title="Sumonadores">
              <div className="flex items-center gap-3">
                {build.summoners.map((s) => (
                  <ItemIcon key={s.id} item={s} size={36} />
                ))}
              </div>
            </Section>

            <Section
              title="Skill Order"
              subtitle={`Prioridade: ${build.skillPriority.join(" > ")}`}
            >
              <SkillOrderTable
                priority={build.skillPriority}
                order={build.skillOrder}
              />
            </Section>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Section ---

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--neutral-950)",
        border: "1px solid var(--neutral-800)",
        borderRadius: "var(--radius-md)",
        padding: 16,
      }}
    >
      <div className="flex items-baseline justify-between mb-3">
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#fff",
          }}
        >
          {title}
        </span>
        {subtitle && (
          <span
            style={{
              fontSize: 10,
              color: "var(--neutral-500)",
              fontWeight: 600,
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

// --- Item / Rune icons ---

function ItemIcon({
  item,
  size = 32,
  badge,
}: {
  item: MockItem | MockRune;
  size?: number;
  badge?: string;
}) {
  return (
    <div
      title={item.name}
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: 4,
        overflow: "hidden",
        background: "var(--neutral-900)",
        border: "1px solid var(--neutral-800)",
        flexShrink: 0,
      }}
    >
      {item.iconUrl ? (
        <img
          src={item.iconUrl}
          alt={item.name}
          width={size}
          height={size}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.opacity = "0";
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 9,
            color: "var(--neutral-500)",
          }}
        >
          ?
        </div>
      )}
      {badge && (
        <span
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            background: "var(--red-600)",
            color: "#fff",
            fontSize: 8,
            fontWeight: 700,
            lineHeight: 1,
            padding: "2px 4px",
            borderTopLeftRadius: 4,
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

function BuildOrderRow({
  label,
  items,
  numbered = false,
}: {
  label: string;
  items: MockItem[];
  numbered?: boolean;
}) {
  return (
    <div>
      <span
        style={{
          fontSize: 9,
          color: "var(--neutral-500)",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          display: "block",
          marginBottom: 6,
        }}
      >
        {label}
      </span>
      <div className="flex items-center gap-1.5 flex-wrap">
        {items.map((it, idx) => (
          <div key={`${it.id}-${idx}`} className="flex items-center gap-1.5">
            <ItemIcon
              item={it}
              size={36}
              badge={numbered ? `${idx + 1}` : undefined}
            />
            {numbered && idx < items.length - 1 && (
              <span style={{ color: "var(--neutral-700)", fontSize: 12 }}>›</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Runas ---

function RunePage({ runes }: { runes: MockRunes }) {
  return (
    <div className="space-y-3">
      <RuneTreeBlock title={runes.primaryTree} runes={runes.primary} keystone />
      <div style={{ height: 1, background: "var(--neutral-800)" }} />
      <RuneTreeBlock title={runes.secondaryTree} runes={runes.secondary} />
      <div style={{ height: 1, background: "var(--neutral-800)" }} />
      <div>
        <span
          style={{
            fontSize: 9,
            color: "var(--neutral-500)",
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            display: "block",
            marginBottom: 6,
          }}
        >
          Fragmentos
        </span>
        <div className="flex flex-col gap-1">
          {runes.shards.map((s, i) => (
            <span
              key={i}
              style={{
                fontSize: 10,
                color: "var(--neutral-300)",
              }}
            >
              · {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function RuneTreeBlock({
  title,
  runes,
  keystone = false,
}: {
  title: string;
  runes: MockRune[];
  keystone?: boolean;
}) {
  return (
    <div>
      <span
        style={{
          fontSize: 9,
          color: "var(--red-500)",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          display: "block",
          marginBottom: 6,
        }}
      >
        {title}
      </span>
      <div className="flex items-center gap-1.5 flex-wrap">
        {runes.map((r, idx) => (
          <ItemIcon
            key={r.id}
            item={r}
            size={keystone && idx === 0 ? 40 : 28}
          />
        ))}
      </div>
    </div>
  );
}

// --- Skill order grid (Blitz-style) ---

function SkillOrderTable({
  priority,
  order,
}: {
  priority: ("Q" | "W" | "E")[];
  order: ("Q" | "W" | "E" | "R")[];
}) {
  const skills: ("Q" | "W" | "E" | "R")[] = ["Q", "W", "E", "R"];
  const skillColor: Record<string, string> = {
    Q: "#3B82F6",
    W: "#22C55E",
    E: "#F59E0B",
    R: "#EF4444",
  };
  const levels = Array.from({ length: 18 }, (_, i) => i + 1);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5">
        {priority.map((p, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 22,
                height: 22,
                borderRadius: 4,
                background: skillColor[p],
                color: "#fff",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {p}
            </span>
            {i < priority.length - 1 && (
              <span style={{ color: "var(--neutral-700)", fontSize: 12 }}>›</span>
            )}
          </span>
        ))}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 2 }}>
          <thead>
            <tr>
              <th style={thStyle}> </th>
              {levels.map((l) => (
                <th key={l} style={{ ...thStyle, color: "var(--neutral-500)" }}>
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {skills.map((sk) => (
              <tr key={sk}>
                <td
                  style={{
                    ...tdLabelStyle,
                    background: skillColor[sk],
                  }}
                >
                  {sk}
                </td>
                {levels.map((l) => {
                  const at = order[l - 1];
                  const active = at === sk;
                  return (
                    <td
                      key={l}
                      style={{
                        ...cellStyle,
                        background: active
                          ? skillColor[sk]
                          : "var(--neutral-900)",
                        color: active ? "#fff" : "transparent",
                        border: active
                          ? `1px solid ${skillColor[sk]}`
                          : "1px solid var(--neutral-800)",
                      }}
                    >
                      {active ? l : ""}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  width: 20,
  fontSize: 9,
  fontWeight: 600,
  textAlign: "center",
  padding: "2px 0",
};

const tdLabelStyle: React.CSSProperties = {
  width: 20,
  height: 20,
  fontSize: 10,
  fontWeight: 700,
  color: "#fff",
  textAlign: "center",
  borderRadius: 3,
};

const cellStyle: React.CSSProperties = {
  width: 20,
  height: 20,
  textAlign: "center",
  fontSize: 9,
  fontWeight: 700,
  borderRadius: 3,
};
