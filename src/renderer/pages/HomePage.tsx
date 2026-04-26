import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Swords, Users } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";

const QUICK_LINKS = [
  {
    to: "/solo-lane",
    title: "Solo Lane",
    description: "Confrontos 1×1 nas rotas top, mid, jungle e ADC.",
    icon: Swords,
  },
  {
    to: "/bot-lane",
    title: "Bot Lane",
    description: "Sinergia ADC + Suporte contra a dupla inimiga.",
    icon: Users,
  },
  {
    to: "/guides",
    title: "Biblioteca",
    description: "Todos os guias publicados, por campeão.",
    icon: BookOpen,
  },
] as const;

export default function HomePage() {
  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Companion App"
        title="Domine"
        accent="seus matchups"
        description="Acesso rápido a guias de confronto, fase por fase, direto do desktop."
      />

      <SectionDivider />

      <div>
        <p className="label-sentinel mb-3 text-neutral-600">Início rápido</p>
        <div className="grid gap-3 md:grid-cols-3">
          {QUICK_LINKS.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.to}
                to={q.to}
                className="group flex flex-col justify-between p-5 transition-all duration-150"
                style={{
                  background: "var(--neutral-800)",
                  border: "1px solid var(--neutral-700)",
                  borderRadius: "var(--radius-lg)",
                  minHeight: 160,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--red-600)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--neutral-700)";
                }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-9 h-9 flex items-center justify-center"
                    style={{
                      background: "var(--neutral-900)",
                      border: "1px solid var(--neutral-700)",
                    }}
                  >
                    <Icon
                      className="w-4 h-4 text-red-500"
                      strokeWidth={1.5}
                    />
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-neutral-600 group-hover:text-red-500 transition-colors"
                    strokeWidth={1.5}
                  />
                </div>
                <div>
                  <h3
                    style={{
                      fontFamily: "var(--font-headline)",
                      fontWeight: 700,
                      fontSize: 18,
                      letterSpacing: "-0.01em",
                      textTransform: "uppercase",
                      color: "#fff",
                    }}
                  >
                    {q.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 12,
                      lineHeight: 1.5,
                      color: "var(--neutral-500)",
                      marginTop: 6,
                    }}
                  >
                    {q.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <SectionDivider />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Guias publicados" value="—" />
        <StatCard label="Patch atual" value="—" />
        <StatCard label="Status API" value="ONLINE" highlight />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="p-5"
      style={{
        background: "var(--neutral-950)",
        border: "1px solid var(--neutral-800)",
      }}
    >
      <p className="label-sentinel text-neutral-600">{label}</p>
      <p
        className="mt-2"
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          color: highlight ? "var(--red-500)" : "#fff",
        }}
      >
        {value}
      </p>
    </div>
  );
}

