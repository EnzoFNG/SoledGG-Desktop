import { useEffect, useState } from "react";
import { Bell, Crown, Globe, Monitor, RefreshCw, Shield, User } from "lucide-react";
import PageHero from "../components/PageHero";
import SectionDivider from "../components/SectionDivider";
import Card from "../components/Card";
import { ActionButton, TextField } from "../components/Controls";
import { useAuth } from "../context/AuthContext";

export default function PreferencesPage() {
  const { user, effectivePlan, devPlanOverride, setDevPlan, role, devRoleOverride, setDevRole } = useAuth();
  const [nick, setNick] = useState(user?.summonerName ?? "");
  const [region, setRegion] = useState(user?.preferredRegion ?? "BR");
  const [overlayEnabled, setOverlayEnabled] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);
  const [appVersion, setAppVersion] = useState<string>("");
  const [checking, setChecking] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  useEffect(() => {
    const api = (window as any)?.soledgg?.app;
    api?.getVersion?.().then((v: string) => setAppVersion(v));
  }, []);

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleCheckForUpdates = async () => {
    const api = (window as any)?.soledgg?.app;
    if (!api?.checkForUpdates) return;
    setChecking(true);
    setUpdateMsg(null);
    try {
      const res = await api.checkForUpdates();
      if (!res.ok) {
        setUpdateMsg(res.reason ?? "Não foi possível verificar agora.");
      } else {
        setUpdateMsg("Verificando atualizações...");
      }
    } catch (err: any) {
      setUpdateMsg(err?.message ?? "Falha ao verificar atualizações.");
    } finally {
      setChecking(false);
      window.setTimeout(() => setUpdateMsg(null), 4000);
    }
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
          <TextField label="Nome" value={user?.username ?? "Visitante"} disabled />
          <TextField label="Email" value={user?.email ?? "—"} disabled />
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

      {import.meta.env.DEV ? (
        <Card>
          <SectionTitle icon={<Crown className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
            DEV - Trocar plano
          </SectionTitle>
          <p style={{ fontSize: 12, color: "var(--neutral-500)", marginTop: 8, lineHeight: 1.6 }}>
            Usado apenas em desenvolvimento para testar fluxos free/premium sem mudar a conta no backend. Plano efetivo: <strong style={{ color: "#fff" }}>{effectivePlan}</strong>{devPlanOverride ? " (override DEV)" : ""}.
          </p>
          <div className="mt-3 flex gap-2">
            <ActionButton onClick={() => setDevPlan("Free")} disabled={effectivePlan === "Free" && devPlanOverride === "Free"}>Forcar Free</ActionButton>
            <ActionButton onClick={() => setDevPlan("Premium")} disabled={effectivePlan === "Premium" && devPlanOverride === "Premium"}>Forcar Premium</ActionButton>
          </div>
        </Card>
      ) : null}

      {import.meta.env.DEV ? (
        <Card>
          <SectionTitle icon={<Shield className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
            DEV - Acesso Admin
          </SectionTitle>
          <p style={{ fontSize: 12, color: "var(--neutral-500)", marginTop: 8, lineHeight: 1.6 }}>
            Apenas em desenvolvimento. Ativa a role <strong style={{ color: "#fff" }}>Admin</strong> na UI para liberar a aba Admin sem alterar o backend. Role efetiva: <strong style={{ color: "#fff" }}>{role ?? "—"}</strong>{devRoleOverride ? " (override DEV)" : ""}.
          </p>
          <div className="mt-3 flex gap-2">
            <ActionButton
              onClick={() => setDevRole("Admin")}
              disabled={devRoleOverride === "Admin"}
            >
              Ativar Admin
            </ActionButton>
            <ActionButton
              onClick={() => setDevRole(null)}
              disabled={devRoleOverride === null}
            >
              Desativar
            </ActionButton>
          </div>
        </Card>
      ) : null}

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

      <Card>
        <SectionTitle icon={<RefreshCw className="w-4 h-4 text-red-500" strokeWidth={1.5} />}>
          Atualizações
        </SectionTitle>
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
              Versão atual
            </p>
            <p
              style={{
                fontSize: 11,
                color: "var(--neutral-500)",
                marginTop: 2,
                lineHeight: 1.5,
              }}
            >
              {appVersion ? `SoledGG v${appVersion}` : "Carregando..."}
              {updateMsg && (
                <>
                  <br />
                  <span style={{ color: "var(--neutral-400)" }}>{updateMsg}</span>
                </>
              )}
            </p>
          </div>
          <ActionButton onClick={handleCheckForUpdates} disabled={checking}>
            {checking ? "Verificando..." : "Verificar atualizações"}
          </ActionButton>
        </div>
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
