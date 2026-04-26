import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Swords,
  Users,
  X,
} from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import ChampionIcon from "../components/ChampionIcon";
import GuideDetail from "../components/guide/GuideDetail";
import { useSoloGuide, useSoloGuidesList } from "../lib/guides";

const PAGE_SIZE = 9;
type TabId = "solo" | "botlane";

const ROLES = [
  { id: "TOP", label: "Top" },
  { id: "JUNGLE", label: "Jungle" },
  { id: "MID", label: "Mid" },
  { id: "ADC", label: "ADC" },
  { id: "SUPPORT", label: "Support" },
] as const;

const DIFFICULTY_OPTIONS = [
  { label: "Todos", value: "all" },
  { label: "Fácil (1-2)", value: "easy" },
  { label: "Médio (3)", value: "medium" },
  { label: "Difícil (4-5)", value: "hard" },
];

const WINRATE_OPTIONS = [
  { label: "Todos", value: "all" },
  { label: "> 52%", value: "52" },
  { label: "> 54%", value: "54" },
  { label: "> 56%", value: "56" },
];

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "4px 12px",
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        fontFamily: "var(--font-body)",
        background: active ? "var(--red-600)" : "var(--neutral-800)",
        color: active ? "#000" : "var(--neutral-500)",
        border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        transition: "all 150ms",
      }}
    >
      {children}
    </button>
  );
}

function PagBtn({
  onClick,
  disabled,
  active,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 32,
        height: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 11,
        fontWeight: 600,
        fontFamily: "var(--font-body)",
        background: active ? "var(--red-600)" : "var(--neutral-800)",
        color: active ? "#000" : "var(--neutral-500)",
        border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
        borderRadius: "var(--radius-sm)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.3 : 1,
        transition: "all 150ms",
      }}
    >
      {children}
    </button>
  );
}

const filterLabelStyle: React.CSSProperties = {
  fontWeight: 600,
  fontSize: 10,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "var(--neutral-600)",
  fontFamily: "var(--font-body)",
  marginBottom: 8,
};

export default function GuidesPage() {
  const [tab, setTab] = useState<TabId>("solo");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [winRateFilter, setWinRateFilter] = useState<string>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

  const { data: allGuides, loading, error } = useSoloGuidesList();
  const { data: selectedGuide } = useSoloGuide(selectedGuideId);

  const filtered = useMemo(() => {
    const list = allGuides ?? [];
    return list.filter((g) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        g.championId.toLowerCase().includes(q) ||
        g.enemyChampionId.toLowerCase().includes(q) ||
        g.championName.toLowerCase().includes(q) ||
        g.enemyChampionName.toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || g.role === roleFilter;
      const matchDiff =
        difficultyFilter === "all" ||
        (difficultyFilter === "easy" && g.difficulty <= 2) ||
        (difficultyFilter === "medium" && g.difficulty === 3) ||
        (difficultyFilter === "hard" && g.difficulty >= 4);
      const matchWR =
        winRateFilter === "all" || g.winRate > parseFloat(winRateFilter);
      return matchSearch && matchRole && matchDiff && matchWR;
    });
  }, [allGuides, search, roleFilter, difficultyFilter, winRateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const hasActiveFilters =
    !!search ||
    roleFilter !== "all" ||
    difficultyFilter !== "all" ||
    winRateFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setDifficultyFilter("all");
    setWinRateFilter("all");
    setPage(1);
  };

  const handleTabChange = (t: TabId) => {
    setTab(t);
    resetFilters();
  };

  return (
    <div className="space-y-8">
      {selectedGuideId && selectedGuide ? (
        <GuideDetail
          guide={selectedGuide}
          isBotLane={selectedGuide.role === "BOTLANE"}
          onBack={() => setSelectedGuideId(null)}
        />
      ) : (
        <>
      <PageHero
        eyebrow="Biblioteca"
        title="Guias de"
        accent="Matchup"
        description="Todos os guias aprovados pela comunidade"
      />

      <SectionDivider />

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div
          className="flex gap-1 p-1 shrink-0"
          style={{
            background: "var(--neutral-950)",
            border: "1px solid var(--neutral-800)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          {(
            [
              { id: "solo", label: "Solo", icon: Swords },
              { id: "botlane", label: "Bot Lane", icon: Users },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => handleTabChange(id)}
                className="flex items-center gap-2 transition-all duration-150"
                style={{
                  padding: "8px 16px",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-body)",
                  background: active ? "var(--red-600)" : "transparent",
                  color: active ? "#000" : "var(--neutral-500)",
                  border: "none",
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                }}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} /> {label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
            style={{ color: "var(--neutral-600)" }}
            strokeWidth={1.5}
          />
          <input
            placeholder="Buscar por campeão..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2.5 focus:outline-none"
            style={{
              background: "var(--neutral-800)",
              border: "1px solid var(--neutral-700)",
              borderRadius: "var(--radius-sm)",
              color: "#fff",
              fontSize: 12,
              fontFamily: "var(--font-body)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          background: "var(--neutral-800)",
          border: "1px solid var(--neutral-700)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
        }}
      >
        <button
          onClick={() => setFiltersOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3"
          style={{
            color: "var(--neutral-400)",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span
              style={{
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                fontFamily: "var(--font-body)",
              }}
            >
              Filtros
            </span>
            {hasActiveFilters && (
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--red-500)" }}
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  resetFilters();
                }}
                className="flex items-center gap-1"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "var(--red-500)",
                  fontFamily: "var(--font-body)",
                  cursor: "pointer",
                }}
              >
                <X className="w-3 h-3" strokeWidth={1.5} /> Limpar
              </span>
            )}
            <ChevronRight
              className="w-4 h-4 transition-transform duration-200"
              style={{ transform: filtersOpen ? "rotate(90deg)" : "none" }}
              strokeWidth={1.5}
            />
          </div>
        </button>

        {filtersOpen && (
          <div
            className="px-4 pb-4 space-y-4"
            style={{ borderTop: "1px solid var(--neutral-700)", paddingTop: 16 }}
          >
            {tab === "solo" && (
              <div>
                <p style={filterLabelStyle}>Lane</p>
                <div className="flex gap-1.5 flex-wrap">
                  <FilterChip
                    active={roleFilter === "all"}
                    onClick={() => {
                      setRoleFilter("all");
                      setPage(1);
                    }}
                  >
                    Todas
                  </FilterChip>
                  {ROLES.map((r) => (
                    <FilterChip
                      key={r.id}
                      active={roleFilter === r.id}
                      onClick={() => {
                        setRoleFilter(r.id);
                        setPage(1);
                      }}
                    >
                      {r.label}
                    </FilterChip>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p style={filterLabelStyle}>Dificuldade</p>
              <div className="flex gap-1.5 flex-wrap">
                {DIFFICULTY_OPTIONS.map((o) => (
                  <FilterChip
                    key={o.value}
                    active={difficultyFilter === o.value}
                    onClick={() => {
                      setDifficultyFilter(o.value);
                      setPage(1);
                    }}
                  >
                    {o.label}
                  </FilterChip>
                ))}
              </div>
            </div>
            <div>
              <p style={filterLabelStyle}>Win Rate mínima</p>
              <div className="flex gap-1.5 flex-wrap">
                {WINRATE_OPTIONS.map((o) => (
                  <FilterChip
                    key={o.value}
                    active={winRateFilter === o.value}
                    onClick={() => {
                      setWinRateFilter(o.value);
                      setPage(1);
                    }}
                  >
                    {o.label}
                  </FilterChip>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--neutral-600)",
            fontFamily: "var(--font-body)",
          }}
        >
          {loading
            ? "Carregando guias..."
            : error
              ? "Erro ao carregar guias"
              : `${filtered.length} guia${filtered.length !== 1 ? "s" : ""} encontrado${filtered.length !== 1 ? "s" : ""}`}
        </p>
        {totalPages > 1 && (
          <p
            style={{
              fontSize: 11,
              color: "var(--neutral-600)",
              fontFamily: "var(--font-body)",
            }}
          >
            Pág. {page} / {totalPages}
          </p>
        )}
      </div>

      {paginated.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <BookOpen
            className="w-10 h-10 mx-auto"
            style={{ color: "var(--neutral-700)" }}
            strokeWidth={1.5}
          />
          <p
            style={{
              color: "var(--neutral-600)",
              fontSize: 13,
              fontFamily: "var(--font-body)",
            }}
          >
            Nenhum guia encontrado.
          </p>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              style={{
                fontSize: 11,
                color: "var(--red-500)",
                fontFamily: "var(--font-body)",
                fontWeight: 600,
                background: "none",
                border: "none",
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {paginated.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedGuideId(g.id)}
                className="text-left group transition-all duration-150"
                style={{
                  background: "var(--neutral-800)",
                  border: "1px solid var(--neutral-700)",
                  padding: 20,
                  borderRadius: "var(--radius-lg)",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--red-600)";
                  e.currentTarget.style.boxShadow =
                    "0 0 20px rgba(183,5,38,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--neutral-700)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <ChampionIcon championId={g.championId} size={32} />
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: "var(--neutral-600)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    VS
                  </span>
                  <ChampionIcon championId={g.enemyChampionId} size={32} />
                  <ChevronRight
                    className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "var(--red-500)" }}
                    strokeWidth={1.5}
                  />
                </div>

                <p
                  style={{
                    fontFamily: "var(--font-headline)",
                    fontWeight: 700,
                    fontSize: 15,
                    textTransform: "uppercase",
                    letterSpacing: "-0.01em",
                    color: "#fff",
                    lineHeight: 1.1,
                    marginBottom: 8,
                  }}
                >
                  {g.championId} vs {g.enemyChampionId}
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--neutral-500)",
                      background: "var(--neutral-950)",
                      padding: "2px 8px",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {g.role}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--neutral-600)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {g.difficulty}/5
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: "var(--neutral-600)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    P{g.patch}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: "var(--red-400)",
                      fontFamily: "var(--font-body)",
                      marginLeft: "auto",
                    }}
                  >
                    {g.winRate.toFixed(1)}%
                  </span>
                </div>

                <p
                  className="line-clamp-2 mt-2"
                  style={{
                    fontSize: 12,
                    color: "var(--neutral-600)",
                    lineHeight: 1.5,
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {g.championName} vs {g.enemyChampionName}
                </p>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 pt-2">
              <PagBtn
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              </PagBtn>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <PagBtn key={p} onClick={() => setPage(p)} active={page === p}>
                  {p}
                </PagBtn>
              ))}
              <PagBtn
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </PagBtn>
            </div>
          )}
        </>
      )}
        </>
      )}
    </div>
  );
}