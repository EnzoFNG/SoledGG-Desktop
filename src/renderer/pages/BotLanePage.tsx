import { useState } from "react";
import ChampionPicker from "../components/ChampionPicker";
import GuideDetail from "../components/guide/GuideDetail";
import { useBotGuideByMatchup } from "../lib/guides";

export default function BotLanePage() {
  const [myAdc, setMyAdc] = useState<string | null>(null);
  const [mySupport, setMySupport] = useState<string | null>(null);
  const [enemyAdc, setEnemyAdc] = useState<string | null>(null);
  const [enemySupport, setEnemySupport] = useState<string | null>(null);

  const allReady = myAdc && mySupport && enemyAdc && enemySupport;
  const { data: guide, loading, error } = useBotGuideByMatchup(
    myAdc,
    mySupport,
    enemyAdc,
    enemySupport,
  );

  return (
    <div className="space-y-10">
      <div className="text-center space-y-3 pt-4">
        <h1
          style={{
            fontFamily: "var(--font-headline)",
            fontWeight: 700,
            fontSize: 48,
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            color: "#fff",
          }}
        >
          Bot Lane <span style={{ color: "var(--red-500)" }}>Matchups</span>
        </h1>
        <p
          style={{
            fontSize: 13,
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
            maxWidth: 520,
            margin: "0 auto",
          }}
        >
          Selecione sua dupla e a dupla inimiga para um guia completo de bot lane
        </p>
      </div>

      <DuoSection
        title="Sua Dupla"
        adc={myAdc}
        support={mySupport}
        onAdc={setMyAdc}
        onSupport={setMySupport}
        adcLabel="Seu ADC"
        supportLabel="Seu Suporte"
        excludeAdc={enemyAdc ? [enemyAdc] : []}
        excludeSupport={enemySupport ? [enemySupport] : []}
      />

      <DuoSection
        title="Dupla Inimiga"
        adc={enemyAdc}
        support={enemySupport}
        onAdc={setEnemyAdc}
        onSupport={setEnemySupport}
        adcLabel="ADC Inimigo"
        supportLabel="Suporte Inimigo"
        excludeAdc={myAdc ? [myAdc] : []}
        excludeSupport={mySupport ? [mySupport] : []}
      />

      {allReady && (() => {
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
              isBotLane
              onBack={() => {
                setMyAdc(null);
                setMySupport(null);
                setEnemyAdc(null);
                setEnemySupport(null);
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
              {error ? (
                "Não foi possível carregar este guia. Tente novamente em instantes."
              ) : (
                <>
                  Guia 2v2 detalhado para{" "}
                  <span style={{ color: "#fff", fontWeight: 700 }}>
                    {myAdc} + {mySupport}
                  </span>{" "}
                  vs{" "}
                  <span style={{ color: "var(--red-500)", fontWeight: 700 }}>
                    {enemyAdc} + {enemySupport}
                  </span>{" "}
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

interface DuoSectionProps {
  title: string;
  adc: string | null;
  support: string | null;
  onAdc: (id: string) => void;
  onSupport: (id: string) => void;
  adcLabel: string;
  supportLabel: string;
  excludeAdc: string[];
  excludeSupport: string[];
}

function DuoSection({
  title,
  adc,
  support,
  onAdc,
  onSupport,
  adcLabel,
  supportLabel,
  excludeAdc,
  excludeSupport,
}: DuoSectionProps) {
  return (
    <section className="space-y-4">
      <h2
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 14,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--red-500)",
        }}
      >
        {title}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          style={{
            background: "var(--neutral-800)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-lg)",
            padding: 20,
          }}
        >
          <ChampionPicker
            role="adc"
            selected={adc}
            onSelect={onAdc}
            label={adcLabel}
            excludeIds={excludeAdc}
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
            role="support"
            selected={support}
            onSelect={onSupport}
            label={supportLabel}
            excludeIds={excludeSupport}
          />
        </div>
      </div>
    </section>
  );
}


