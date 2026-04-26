import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ChampionIcon from "./ChampionIcon";
import { getChampionsByRole, searchChampions, type RoleId } from "../lib/champions";

interface Props {
  role: RoleId;
  selected: string | null;
  onSelect: (id: string) => void;
  label: string;
  excludeIds?: string[];
  accent?: "red" | "neutral";
}

export default function ChampionPicker({
  role,
  selected,
  onSelect,
  label,
  excludeIds = [],
  accent = "red",
}: Props) {
  const [query, setQuery] = useState("");

  const champions = useMemo(() => {
    const list = query ? searchChampions(query, role) : getChampionsByRole(role);
    return list.filter((c) => !excludeIds.includes(c.id));
  }, [query, role, excludeIds]);

  const labelColor = accent === "red" ? "var(--red-500)" : "var(--neutral-400)";

  return (
    <div className="flex flex-col gap-3 h-full">
      <p
        style={{
          fontWeight: 700,
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: labelColor,
          fontFamily: "var(--font-body)",
        }}
      >
        {label}
      </p>

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
          style={{ color: "var(--neutral-600)" }}
          strokeWidth={1.5}
        />
        <input
          placeholder="Buscar campeão..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-3 py-2 focus:outline-none"
          style={{
            background: "var(--neutral-950)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-sm)",
            color: "#fff",
            fontSize: 12,
            fontFamily: "var(--font-body)",
          }}
        />
      </div>

      <div
        className="overflow-y-auto pr-1 grid grid-cols-5 gap-2"
        style={{ maxHeight: 240, alignContent: "start" }}
      >
        {champions.map((c) => {
          const isActive = selected === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className="flex flex-col items-center gap-1 p-1 transition-all"
              style={{
                background: isActive ? "rgba(229,6,47,0.12)" : "transparent",
                border: `1px solid ${isActive ? "var(--red-600)" : "transparent"}`,
                borderRadius: "var(--radius-sm)",
                cursor: "pointer",
              }}
            >
              <ChampionIcon championId={c.id} size={44} />
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: isActive ? "#fff" : "var(--neutral-500)",
                  fontFamily: "var(--font-body)",
                  maxWidth: 56,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {c.name}
              </span>
            </button>
          );
        })}
        {champions.length === 0 && (
          <p
            className="col-span-5 text-center py-6"
            style={{
              fontSize: 11,
              color: "var(--neutral-600)",
              fontFamily: "var(--font-body)",
            }}
          >
            Nenhum campeão encontrado.
          </p>
        )}
      </div>
    </div>
  );
}
