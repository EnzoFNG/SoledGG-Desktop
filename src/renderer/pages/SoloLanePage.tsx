import { useState } from "react";
import ChampionPicker from "../components/ChampionPicker";
import GuideDetail from "../components/guide/GuideDetail";
import { useSoloGuideByMatchup } from "../lib/guides";
import { ROLE_ICON_URLS, type RoleId } from "../lib/champions";

const ROLE_TO_API: Record<RoleId, string> = {
  top: "Top",
  jungle: "Jungle",
  mid: "Mid",
  adc: "Adc",
  support: "Support",
};

const ROLE_LABELS: { id: RoleId; label: string }[] = [
  { id: "top", label: "Top" },
  { id: "jungle", label: "Jungle" },
  { id: "mid", label: "Mid" },
  { id: "adc", label: "ADC" },
  { id: "support", label: "Support" },
];

export default function SoloLanePage() {
  const [role, setRole] = useState<RoleId>("mid");
  const [myChamp, setMyChamp] = useState<string | null>(null);
  const [enemyChamp, setEnemyChamp] = useState<string | null>(null);

  const { data: guide, loading, error } = useSoloGuideByMatchup(
    myChamp,
    enemyChamp,
    myChamp && enemyChamp ? ROLE_TO_API[role] : null,
  );

  return (
    <div className="space-y-10">
      <div className="text-center space-y-3 pt-4">
        <p
          style={{
            fontWeight: 600,
            fontSize: 11,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--red-500)",
            fontFamily: "var(--font-body)",
          }}
        >
          — Matchup Guide
        </p>
        <h1
          style={{
            fontFamily: "var(--font-headline)",
            fontWeight: 700,
            fontSize: 56,
            lineHeight: 0.9,
            letterSpacing: "-0.03em",
            textTransform: "uppercase",
            color: "#fff",
          }}
        >
          Solo Lane
          <br />
          <span style={{ color: "var(--red-500)" }}>Matchups</span>
        </h1>
        <p
          style={{
            fontSize: 13,
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
            maxWidth: 480,
            margin: "0 auto",
          }}
        >
          Selecione seu campeão e o inimigo para um guia fase por fase
        </p>
      </div>

      <div className="space-y-4">
        <p
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "var(--neutral-600)",
            fontFamily: "var(--font-body)",
          }}
        >
          Selecionar Lane
        </p>
        <div className="flex justify-center gap-2 flex-wrap">
          {ROLE_LABELS.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                onClick={() => {
                  setRole(r.id);
                  setMyChamp(null);
                  setEnemyChamp(null);
                }}
                className="flex flex-col items-center justify-center gap-1.5 transition-all duration-150"
                style={{
                  width: 88,
                  height: 78,
                  background: active ? "rgba(229,6,47,0.12)" : "var(--neutral-800)",
                  border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
                  borderRadius: "var(--radius-lg)",
                  cursor: "pointer",
                }}
              >
                <img
                  src={ROLE_ICON_URLS[r.id]}
                  alt={r.label}
                  style={{
                    width: 28,
                    height: 28,
                    filter: active ? "none" : "grayscale(1) opacity(0.6)",
                  }}
                  onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                />
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: active ? "#fff" : "var(--neutral-500)",
                    fontFamily: "var(--font-body)",
                  }}
                >
                  {r.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-stretch">
        <div
          style={{
            background: "var(--neutral-800)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-lg)",
            padding: 20,
          }}
        >
          <ChampionPicker
            role={role}
            selected={myChamp}
            onSelect={setMyChamp}
            label="Seu Campeão"
            excludeIds={enemyChamp ? [enemyChamp] : []}
          />
        </div>

        <div className="flex flex-col items-center justify-center gap-3 px-2">
          <div
            style={{
              width: 1,
              flex: 1,
              background: "var(--neutral-700)",
              minHeight: 40,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-headline)",
              fontWeight: 700,
              fontSize: 22,
              color: "var(--red-500)",
              letterSpacing: "0.02em",
            }}
          >
            VS
          </span>
          <div
            style={{
              width: 1,
              flex: 1,
              background: "var(--neutral-700)",
              minHeight: 40,
            }}
          />
        </div>

        <div
          style={{
            background: "var(--neutral-800)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-lg)",
            padding: 20,
          }}
        >
          <ChampionPicker
            role={role}
            selected={enemyChamp}
            onSelect={setEnemyChamp}
            label="Campeão Inimigo"
            excludeIds={myChamp ? [myChamp] : []}
          />
        </div>
      </div>

      {myChamp && enemyChamp && (() => {
        if (loading) {
          return (
            <div
              className="text-center py-6"
              style={{
                background: "var(--neutral-800)",
                border: "1px solid var(--neutral-700)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              <p style={{ fontSize: 12, color: "var(--neutral-500)", fontFamily: "var(--font-body)" }}>
                Carregando guia...
              </p>
            </div>
          );
        }
        if (guide) {
          return (
            <GuideDetail
              guide={guide}
              onBack={() => {
                setMyChamp(null);
                setEnemyChamp(null);
              }}
            />
          );
        }
        return (
          <div
            className="text-center py-6"
            style={{
              background: "var(--neutral-800)",
              border: "1px solid var(--neutral-700)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <p
              style={{
                fontSize: 12,
                color: "var(--neutral-500)",
                fontFamily: "var(--font-body)",
              }}
            >
              {error
                ? "Não foi possível carregar este guia. Tente novamente em instantes."
                : (
                  <>
                    Guia de matchup detalhado para{" "}
                    <span style={{ color: "#fff", fontWeight: 700 }}>{myChamp}</span> vs{" "}
                    <span style={{ color: "var(--red-500)", fontWeight: 700 }}>{enemyChamp}</span>{" "}
                    estará disponível em breve.
                  </>
                )}
            </p>
          </div>
        );
      })()}
    </div>
  );
}

