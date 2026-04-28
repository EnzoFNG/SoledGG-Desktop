import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
  authSecondaryButtonClass,
} from "../../components/auth/AuthLayout";
import { AuthHttpError, register } from "../../lib/auth";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [summonerName, setSummonerName] = useState("");
  const [region, setRegion] = useState("BR1");
  const [puuid, setPuuid] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function detectSummoner() {
    if (!window.soledgg?.lol) {
      setError("Detecção do invocador disponível apenas no Desktop.");
      return;
    }
    setDetecting(true);
    setError(null);
    try {
      const info = await window.soledgg.lol.getSummoner();
      if (!info) {
        setError(
          "Cliente do LoL não detectado. Abra o cliente e tente novamente, ou preencha manualmente.",
        );
        return;
      }
      setSummonerName(info.summonerName);
      if (info.puuid) setPuuid(info.puuid);
      if (info.region) setRegion(info.region);
    } finally {
      setDetecting(false);
    }
  }

  // Tenta detectar automaticamente ao abrir a página.
  useEffect(() => {
    detectSummoner().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(evt: FormEvent) {
    evt.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await register({
        username,
        email,
        password,
        summonerName: summonerName || null,
        preferredRegion: region || null,
        riotPuuid: puuid,
      });
      navigate(`/auth/verify-email?email=${encodeURIComponent(res.email)}`, {
        replace: true,
      });
    } catch (err) {
      const message =
        err instanceof AuthHttpError ? err.message : "Erro ao criar conta.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Criar conta"
      subtitle="Vincule seu invocador e receba dicas de matchup"
      footer={
        <>
          Já tem conta?{" "}
          <Link to="/auth/login" className="text-red-400 hover:text-red-300">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthField label="Nome de usuário" htmlFor="username">
          <input
            id="username"
            type="text"
            autoComplete="username"
            required
            minLength={3}
            className={authInputClass}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </AuthField>
        <AuthField label="E-mail" htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            className={authInputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </AuthField>
        <AuthField
          label="Senha"
          htmlFor="password"
          hint="Mínimo 8 caracteres, com maiúscula, número e símbolo."
        >
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={authInputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </AuthField>

        <div className="grid grid-cols-[1fr_120px] gap-3">
          <AuthField label="Nome de invocador" htmlFor="summoner">
            <input
              id="summoner"
              type="text"
              className={authInputClass}
              value={summonerName}
              onChange={(e) => setSummonerName(e.target.value)}
              placeholder="Detectado automaticamente do LoL"
            />
          </AuthField>
          <AuthField label="Região" htmlFor="region">
            <input
              id="region"
              type="text"
              className={authInputClass}
              value={region}
              onChange={(e) => setRegion(e.target.value.toUpperCase())}
            />
          </AuthField>
        </div>

        <button
          type="button"
          onClick={() => detectSummoner().catch(() => undefined)}
          className={authSecondaryButtonClass}
          disabled={detecting}
        >
          {detecting ? "Detectando..." : "Detectar invocador novamente"}
        </button>

        <AuthError message={error} />

        <button type="submit" className={authButtonClass} disabled={submitting}>
          {submitting ? "Criando conta..." : "Criar conta"}
        </button>
      </form>
    </AuthLayout>
  );
}
