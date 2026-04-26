import { ArrowRight, Check, Crown, Lock, Zap } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";

const FREE_FEATURES = [
  "Visão resumida dos guias (TL;DR)",
  "Dificuldade do matchup",
  "Win rate e pick rate",
  "Acesso à biblioteca de guias",
  "Erros comuns e como evitá-los",
  "Guias Bot Lane",
  "Overlay in-game básico",
];

const PREMIUM_FEATURES: Array<{ label: string; sub?: string[] }> = [
  { label: "Tudo do plano Free" },
  { label: "Guia completo fase por fase" },
  { label: "Combos e sequências detalhadas" },
  { label: "Tips de mastery por campeão" },
  {
    label: "Overlay premium",
    sub: [
      "Timeline de power spikes comparativa",
      "Cooldown tracking contextual",
    ],
  },
  { label: "Análise pós-partida automática" },
];

export default function SubscriptionPage() {
  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Planos"
        title="Escolha seu"
        accent="Plano"
        description="Comece gratuitamente e faça upgrade para acessar guias completos e recursos exclusivos."
      />

      <SectionDivider />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Free */}
        <div
          className="flex flex-col p-7"
          style={{
            background: "var(--neutral-800)",
            border: "1px solid var(--neutral-700)",
            borderRadius: "var(--radius-xl)",
          }}
        >
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 flex items-center justify-center"
                style={{ background: "var(--neutral-700)" }}
              >
                <Zap
                  className="w-4 h-4"
                  style={{ color: "var(--neutral-500)" }}
                  strokeWidth={1.5}
                />
              </div>
              <span
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 20,
                  textTransform: "uppercase",
                  color: "#fff",
                }}
              >
                Free
              </span>
            </div>
            <div className="flex items-end gap-1">
              <span
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 40,
                  lineHeight: 1,
                  color: "#fff",
                }}
              >
                R$ 0
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: "var(--neutral-600)",
                  marginBottom: 4,
                }}
              >
                /mês
              </span>
            </div>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-600)",
                marginTop: 4,
              }}
            >
              Sempre gratuito
            </p>
          </div>

          <ul className="space-y-3 flex-1 mb-7">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2.5">
                <Check
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: "var(--neutral-500)" }}
                  strokeWidth={1.5}
                />
                <span style={{ fontSize: 13, color: "var(--neutral-500)" }}>{f}</span>
              </li>
            ))}
          </ul>

          <button
            disabled
            style={{
              width: "100%",
              padding: "12px 0",
              background: "var(--neutral-700)",
              color: "var(--neutral-500)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontFamily: "var(--font-body)",
              border: "none",
              cursor: "not-allowed",
              borderRadius: "var(--radius-md)",
            }}
          >
            Plano Atual
          </button>
        </div>

        {/* Premium */}
        <div
          className="relative flex flex-col p-7"
          style={{
            background: "var(--neutral-800)",
            border: "2px solid var(--red-600)",
            borderRadius: "var(--radius-xl)",
            boxShadow: "0 0 40px rgba(183,5,38,0.15)",
          }}
        >
          <div style={{ position: "absolute", top: -13, left: 24 }}>
            <span
              style={{
                display: "inline-block",
                padding: "4px 14px",
                background: "var(--red-600)",
                color: "#000",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                fontFamily: "var(--font-body)",
                borderRadius: 999,
              }}
            >
              Recomendado
            </span>
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 flex items-center justify-center"
                style={{ background: "rgba(183,5,38,0.15)" }}
              >
                <Crown
                  className="w-4 h-4"
                  style={{ color: "var(--red-500)" }}
                  strokeWidth={1.5}
                />
              </div>
              <span
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 20,
                  textTransform: "uppercase",
                  color: "var(--red-400)",
                }}
              >
                Premium
              </span>
            </div>
            <div className="flex items-end gap-1">
              <span
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 40,
                  lineHeight: 1,
                  color: "#fff",
                }}
              >
                R$ 9
              </span>
              <span
                style={{
                  fontFamily: "var(--font-headline)",
                  fontWeight: 700,
                  fontSize: 24,
                  lineHeight: 1,
                  color: "#fff",
                }}
              >
                ,90
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: "var(--neutral-600)",
                  marginBottom: 4,
                }}
              >
                /mês
              </span>
            </div>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-600)",
                marginTop: 4,
              }}
            >
              Cancele quando quiser
            </p>
          </div>

          <ul className="space-y-3 flex-1 mb-7">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f.label} className="flex items-start gap-2.5">
                <ArrowRight
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: "var(--red-500)" }}
                  strokeWidth={1.5}
                />
                <div>
                  <span style={{ fontSize: 13, color: "#fff" }}>{f.label}</span>
                  {f.sub && (
                    <ul className="mt-1.5 space-y-1">
                      {f.sub.map((s) => (
                        <li key={s} className="flex items-start gap-1.5">
                          <span style={{ color: "var(--red-600)", marginTop: 2 }}>›</span>
                          <span style={{ fontSize: 12, color: "var(--neutral-500)" }}>{s}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <button
            onClick={() => alert("Em breve: assinatura premium")}
            style={{
              width: "100%",
              padding: "14px 0",
              background: "var(--red-600)",
              color: "#000",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              fontFamily: "var(--font-body)",
              border: "none",
              cursor: "pointer",
              borderRadius: "var(--radius-md)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--red-500)";
              e.currentTarget.style.boxShadow = "0 0 24px rgba(229,6,47,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--red-600)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Crown className="w-4 h-4" strokeWidth={1.5} />
            Assinar Premium
          </button>
          <p
            className="text-center mt-3"
            style={{ fontSize: 10, color: "var(--neutral-700)" }}
          >
            Em breve · Pagamento via PIX ou Cartão
          </p>
        </div>
      </div>

      <div
        className="p-5 flex items-start gap-4"
        style={{
          background: "var(--neutral-800)",
          borderLeft: "2px solid var(--red-700)",
        }}
      >
        <Lock
          className="w-4 h-4 shrink-0 mt-0.5"
          style={{ color: "var(--red-500)" }}
          strokeWidth={1.5}
        />
        <div>
          <p
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#fff",
              marginBottom: 4,
            }}
          >
            Recursos Premium bloqueados
          </p>
          <p
            style={{
              fontSize: 12,
              color: "var(--neutral-500)",
              lineHeight: 1.6,
            }}
          >
            No plano gratuito você tem acesso ao overlay básico e resumos dos
            guias. Faça upgrade para o Premium para desbloquear guias fase por
            fase, combos, tips de mastery, overlay avançado e análise
            pós-partida.
          </p>
        </div>
      </div>
    </div>
  );
}
