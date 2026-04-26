import type { GuideBuild, GuideItem, GuideRune, GuideRunes, GuideSituationalEntry, GuideSituationalRuneEntry } from "../../lib/guides";
import { RUNE_TREES, SHARD_ROWS, type RuneTreeDef } from "../../lib/mockData/catalog";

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
              title="Ordem de Itens Core"
              subtitle={
                build.winRatePct !== undefined
                  ? `${build.winRatePct.toFixed(1)}% WR · ${build.matches?.toLocaleString("pt-BR") ?? "-"} jogos`
                  : undefined
              }
            >
              <CoreBuildOrder
                starter={build.starter}
                core={build.core}
                boots={build.boots}
              />
            </Section>

            {build.buildPath?.length > 0 && (
              <Section title="Caminho da Build">
                <BuildPathChain items={build.buildPath} />
              </Section>
            )}

            {build.situational?.length > 0 && (
              <Section title="Situacional">
                <SituationalGrid entries={build.situational} />
              </Section>
            )}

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

function BuildOrderRow(_: { label: string; items: MockItem[]; numbered?: boolean }) {
  return null;
}
void BuildOrderRow;

// --- Core Build Order (Blitz-style: Starting / 1st / 2nd / 3rd / ...) ---

function CoreBuildOrder({
  starter,
  core,
  boots,
}: {
  starter: MockItem[];
  core: MockItem[];
  boots?: MockItem;
}) {
  const slots: { label: string; items: MockItem[] }[] = [];
  if (starter.length > 0) slots.push({ label: "Início", items: starter });

  const ordered: MockItem[] = [];
  if (boots) ordered.push(boots);
  for (const c of core) ordered.push(c);

  ordered.forEach((it, i) => {
    slots.push({ label: ordinal(i + 1), items: [it] });
  });

  return (
    <div className="flex items-end gap-3 flex-wrap">
      {slots.map((slot, idx) => (
        <div key={`${slot.label}-${idx}`} className="flex flex-col items-center gap-1.5">
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "var(--neutral-500)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {slot.label}
          </span>
          <div className="flex items-center gap-1">
            {slot.items.map((it, i) => (
              <ItemIcon key={`${it.id}-${i}`} item={it} size={44} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ordinal(n: number): string {
  return `${n}º`;
}

// --- Build Path (linear arrow chain) ---

function BuildPathChain({ items }: { items: MockItem[] }) {
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {items.map((it, idx) => (
        <div key={`${it.id}-${idx}`} className="flex items-center gap-1">
          <ItemIcon item={it} size={32} />
          {idx < items.length - 1 && (
            <span style={{ color: "var(--neutral-700)", fontSize: 14, fontWeight: 700 }}>›</span>
          )}
        </div>
      ))}
    </div>
  );
}

// --- Situational grid (icons + labelled "when" reasons) ---

function SituationalGrid({ entries }: { entries: GuideSituationalEntry[] }) {
  const sorted = [...entries].sort((a, b) => a.priority - b.priority);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 flex-wrap">
        {sorted.map((s) => (
          <ItemIcon key={s.item.id} item={s.item} size={36} />
        ))}
      </div>
      {sorted.some((s) => s.when) && (
        <div className="flex flex-col gap-2">
          {sorted
            .filter((s) => !!s.when)
            .map((s) => (
              <div
                key={`reason-${s.item.id}`}
                className="flex items-start gap-2"
                style={{
                  background: "var(--neutral-900)",
                  border: "1px solid var(--neutral-800)",
                  borderRadius: 6,
                  padding: "6px 8px",
                }}
              >
                <ItemIcon item={s.item} size={24} />
                <div style={{ fontSize: 11, color: "var(--neutral-300)", lineHeight: 1.4 }}>
                  <strong style={{ color: "#fff", marginRight: 4 }}>{s.item.name}:</strong>
                  {s.when}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// --- Runas ---

function RunePage({ runes }: { runes: MockRunes }) {
  const primaryTree = findTree(runes.primaryTree);
  const secondaryTree = findTree(runes.secondaryTree);
  const selectedIds = new Set<string>([
    ...runes.primary.map((r) => r.id),
    ...runes.secondary.map((r) => r.id),
  ]);

  return (
    <div className="space-y-4">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          alignItems: "start",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <RuneTreeFull tree={primaryTree} selectedIds={selectedIds} highlightKeystone />
        </div>
        <div style={{ minWidth: 0 }} className="space-y-3">
          <RuneTreeFull tree={secondaryTree} selectedIds={selectedIds} skipKeystone />
          <div style={{ height: 1, background: "var(--neutral-800)", margin: "4px 0" }} />
          <ShardRows selectedShards={runes.shards} />
        </div>
      </div>

      {runes.situational?.length > 0 && (
        <SituationalRunes entries={runes.situational} />
      )}
    </div>
  );
}

function findTree(name: string): RuneTreeDef | undefined {
  if (!name) return undefined;
  const lc = name.toLowerCase();
  return RUNE_TREES.find(
    (t) => t.key.toLowerCase() === lc || t.name.toLowerCase() === lc,
  );
}

function RuneTreeFull({
  tree,
  selectedIds,
  highlightKeystone = false,
  skipKeystone = false,
}: {
  tree?: RuneTreeDef;
  selectedIds: Set<string>;
  highlightKeystone?: boolean;
  skipKeystone?: boolean;
}) {
  if (!tree) return null;

  return (
    <div className="space-y-2" style={{ minWidth: 0 }}>
      <div className="flex items-center gap-2">
        <img src={tree.iconUrl} alt={tree.name} width={18} height={18} />
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "var(--red-500)",
          }}
        >
          {tree.name}
        </span>
      </div>

      {tree.slots.map((row, rowIdx) => {
        if (skipKeystone && rowIdx === 0) return null;
        const isKeystoneRow = rowIdx === 0;
        const size = isKeystoneRow && highlightKeystone ? 38 : 24;

        return (
          <div
            key={rowIdx}
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${row.length}, 1fr)`,
              gap: 6,
              justifyItems: "center",
              alignItems: "center",
            }}
          >
            {row.map((rune) => (
              <RuneSlot
                key={rune.id}
                rune={rune}
                size={size}
                selected={selectedIds.has(rune.id)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function RuneSlot({
  rune,
  size,
  selected,
}: {
  rune: MockRune;
  size: number;
  selected: boolean;
}) {
  return (
    <div
      title={rune.name}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        position: "relative",
        background: selected ? "rgba(229,6,47,0.08)" : "var(--neutral-900)",
        border: selected ? "2px solid var(--red-500)" : "1px solid var(--neutral-800)",
        boxShadow: selected ? "0 0 6px rgba(229,6,47,0.35)" : "none",
        opacity: selected ? 1 : 0.35,
        filter: selected ? "none" : "grayscale(0.6)",
        transition: "all 120ms ease",
        flexShrink: 0,
      }}
    >
      {rune.iconUrl && (
        <img
          src={rune.iconUrl}
          alt={rune.name}
          width={size}
          height={size}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.opacity = "0";
          }}
        />
      )}
    </div>
  );
}

function ShardRows({ selectedShards }: { selectedShards: string[] }) {
  const selected = new Set(selectedShards.map((s) => s.toLowerCase()));

  return (
    <div className="space-y-1.5">
      <span
        style={{
          fontSize: 9,
          color: "var(--neutral-500)",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        Fragmentos
      </span>
      {SHARD_ROWS.map((row, rIdx) => (
        <div
          key={rIdx}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${row.length}, 1fr)`,
            gap: 6,
            justifyItems: "center",
          }}
        >
          {row.map((shard) => {
            const isSelected =
              selected.has(shard.id.toLowerCase()) ||
              selected.has(shard.label.toLowerCase());
            return (
              <div
                key={`${rIdx}-${shard.id}`}
                title={shard.label}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  overflow: "hidden",
                  background: "var(--neutral-900)",
                  border: isSelected
                    ? "2px solid var(--red-500)"
                    : "1px solid var(--neutral-800)",
                  opacity: isSelected ? 1 : 0.35,
                  filter: isSelected ? "none" : "grayscale(0.6)",
                  flexShrink: 0,
                }}
              >
                <img
                  src={shard.iconUrl}
                  alt={shard.label}
                  width={22}
                  height={22}
                  style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function SituationalRunes({ entries }: { entries: GuideSituationalRuneEntry[] }) {
  const sorted = [...entries].sort((a, b) => a.priority - b.priority);
  return (
    <div
      style={{
        borderTop: "1px solid var(--neutral-800)",
        paddingTop: 12,
      }}
      className="space-y-2"
    >
      <span
        style={{
          fontSize: 9,
          color: "var(--neutral-500)",
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        Runas Situacionais
      </span>
      <div className="flex flex-col gap-1.5">
        {sorted.map((s) => (
          <div
            key={`rune-${s.rune.id}`}
            className="flex items-start gap-2"
            style={{
              background: "var(--neutral-900)",
              border: "1px solid var(--neutral-800)",
              borderRadius: 6,
              padding: "6px 8px",
            }}
          >
            <RuneSlot rune={s.rune} size={22} selected />
            <div style={{ fontSize: 11, color: "var(--neutral-300)", lineHeight: 1.4, minWidth: 0 }}>
              <strong style={{ color: "#fff", marginRight: 4 }}>{s.rune.name}:</strong>
              {s.when}
            </div>
          </div>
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
