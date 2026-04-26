import { useState } from "react";
import { Bell, Globe, Monitor, User } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import Card from "../components/Card";
import { ActionButton, TextField } from "../components/Controls";

export default function PreferencesPage() {
  const [nick, setNick] = useState("");
  const [region, setRegion] = useState("BR");
  const [overlayEnabled, setOverlayEnabled] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow="Settings"
        title="Preferências"
        accent="& Conta"
        description="Personalize sua experiência: perfil, idioma, overlay e notificações."
      />

      <SectionDivider />

      <Card>
        <SectionTitle icon={<User className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
          Perfil
        </SectionTitle>

        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <TextField label="Nome" value="Invocador" disabled />
          <TextField label="Email" value="invocador@soled.gg" disabled />
          <TextField
            label="Nickname no LoL"
            value={nick}
            onChange={setNick}
            placeholder="Seu nick…"
          />
          <TextField
            label="Região"
            value={region}
            onChange={setRegion}
            placeholder="BR, NA, EUW…"
          />
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Monitor className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
          Overlay
        </SectionTitle>
        <div className="mt-4 space-y-3">
          <ToggleRow
            label="Ativar overlay durante a partida"
            description="Mostra dicas em tempo real sobre o cliente do jogo."
            value={overlayEnabled}
            onChange={setOverlayEnabled}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Bell className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
          Notificações
        </SectionTitle>
        <div className="mt-4 space-y-3">
          <ToggleRow
            label="Notificações de novos guias"
            description="Avisa quando um guia novo é publicado para um campeão favorito."
            value={notifications}
            onChange={setNotifications}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Globe className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
          Idioma
        </SectionTitle>
        <p
          style={{
            fontSize: 12,
            color: "var(--neutral-500)",
            marginTop: 8,
            lineHeight: 1.6,
          }}
        >
          A interface está em <strong style={{ color: "#fff" }}>Português (BR)</strong>.
          Outros idiomas serão adicionados em breve.
        </p>
      </Card>

      <div className="flex justify-end">
        <ActionButton onClick={handleSave} disabled={saved}>
          {saved ? "Salvo!" : "Salvar Preferências"}
        </ActionButton>
      </div>
    </div>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h3
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 16,
          letterSpacing: "-0.01em",
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        {children}
      </h3>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{label}</p>
        {description && (
          <p
            style={{
              fontSize: 11,
              color: "var(--neutral-500)",
              marginTop: 2,
              lineHeight: 1.5,
            }}
          >
            {description}
          </p>
        )}
      </div>
      <button
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
        style={{
          width: 40,
          height: 22,
          borderRadius: 999,
          background: value ? "var(--red-600)" : "var(--neutral-700)",
          border: "none",
          cursor: "pointer",
          position: "relative",
          transition: "background 150ms",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: value ? 21 : 3,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: value ? "#000" : "var(--neutral-400)",
            transition: "left 150ms",
          }}
        />
      </button>
    </div>
  );
}
