import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Database, FlaskConical } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import Card, { EmptyState, Pill } from "../components/Card";
import Tabs, { ActionButton } from "../components/Controls";
import {
  listSoloMatchupGuides,
  listBotLaneMatchupGuides,
  type SoloMatchupGuideListItem,
  type BotLaneMatchupGuideListItem,
} from "../lib/api";
import {
  getDataSource,
  setDataSource,
  subscribeDataSource,
  type DataSource,
} from "../lib/dataSource";
import { useAsync } from "../lib/useAsync";
import Loading from "../components/Loading";

type Tab = "solo" | "botlane";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("solo");
  const [source, setSource] = useState<DataSource>(getDataSource());

  useEffect(() => subscribeDataSource(setSource), []);

  const switchSource = (next: DataSource) => {
    if (next === source) return;
    setDataSource(next);
    // Forçar reload para invalidar caches dos hooks (useAsync, etc).
    window.location.reload();
  };

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Backstage"
        title="Painel"
        accent="Admin"
        description="Curadoria de guias de matchups, campeões e patches."
      />

      <SectionDivider />

      <DataSourceCard source={source} onChange={switchSource} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { id: "solo", label: "Solo Lane" },
            { id: "botlane", label: "Bot Lane" },
          ]}
        />
        <ActionButton onClick={() => alert("Em breve: criação de guia")}>
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          Novo Guia
        </ActionButton>
      </div>

      {tab === "solo" ? <SoloList /> : <BotList />}
    </div>
  );
}

function DataSourceCard({
  source,
  onChange,
}: {
  source: DataSource;
  onChange: (next: DataSource) => void;
}) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {source === "mock" ? (
            <FlaskConical className="w-4 h-4 text-red-500" strokeWidth={1.5} />
          ) : (
            <Database className="w-4 h-4 text-red-500" strokeWidth={1.5} />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 14,
                  textTransform: "uppercase",
                  color: "#fff",
                }}
              >
                Fonte de dados
              </h3>
              <Pill tone={source === "mock" ? "neutral" : "red"}>
                {source === "mock" ? "MOCK" : "API"}
              </Pill>
            </div>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-500)",
                marginTop: 2,
                lineHeight: 1.5,
              }}
            >
              {source === "mock"
                ? "Dados locais embarcados. Útil para dev offline e demos."
                : "Conectado ao backend de produção (ou VITE_API_URL)."}
            </p>
          </div>
        </div>

        <div className="flex gap-1.5">
          <SourceButton
            label="Usar API"
            active={source === "api"}
            onClick={() => onChange("api")}
          />
          <SourceButton
            label="Ver mock"
            active={source === "mock"}
            onClick={() => onChange("mock")}
          />
        </div>
      </div>
    </Card>
  );
}

function SourceButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "0 14px",
        height: 32,
        fontSize: 11,
        fontWeight: 700,
        background: active ? "var(--red-600)" : "var(--neutral-800)",
        color: active ? "#000" : "var(--neutral-400)",
        border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
        borderRadius: "var(--radius-sm)",
        cursor: active ? "default" : "pointer",
        fontFamily: "var(--font-body)",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
      }}
    >
      {label}
    </button>
  );
}

function SoloList() {
  const { data, loading, error } = useAsync(() => listSoloMatchupGuides(1, 50), []);
  if (loading) return <Loading />;
  if (error) return <p style={{ color: "var(--red-400)", fontSize: 13 }}>{error}</p>;
  const items = data?.data.items ?? [];
  if (items.length === 0)
    return (
      <EmptyState
        title="Nenhum guia"
        description="Crie o primeiro guia Solo Lane clicando em 'Novo Guia'."
      />
    );

  return (
    <div className="space-y-2">
      {items.map((g) => (
        <GuideRow key={g.id} guide={g} />
      ))}
    </div>
  );
}

function BotList() {
  const { data, loading, error } = useAsync(() => listBotLaneMatchupGuides(1, 50), []);
  if (loading) return <Loading />;
  if (error) return <p style={{ color: "var(--red-400)", fontSize: 13 }}>{error}</p>;
  const items = data?.data.items ?? [];
  if (items.length === 0)
    return (
      <EmptyState
        title="Nenhum guia"
        description="Crie o primeiro guia Bot Lane clicando em 'Novo Guia'."
      />
    );

  return (
    <div className="space-y-2">
      {items.map((g) => (
        <GuideRow key={g.id} guide={g} />
      ))}
    </div>
  );
}

function GuideRow({ guide }: { guide: SoloMatchupGuideListItem | BotLaneMatchupGuideListItem }) {
  const role = "role" in guide ? guide.role : "Bot Lane";
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4 justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Pill tone="red">{role}</Pill>
          <div className="min-w-0">
            <p
              style={{
                fontFamily: "var(--font-headline)",
                fontWeight: 700,
                fontSize: 14,
                textTransform: "uppercase",
                color: "#fff",
              }}
            >
              {guide.id.slice(0, 8)}
            </p>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-500)",
                marginTop: 2,
              }}
            >
              v{guide.version} · patch {guide.patch} · dificuldade {guide.difficulty}/5
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Pill tone="muted">{guide.status}</Pill>
          <button
            className="p-2 text-neutral-500 hover:text-white transition-colors"
            aria-label="Editar"
            onClick={() => alert("Em breve: editar guia")}
          >
            <Pencil className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            className="p-2 text-neutral-500 hover:text-red-500 transition-colors"
            aria-label="Excluir"
            onClick={() => alert("Em breve: excluir guia")}
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </Card>
  );
}
