import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
  authSecondaryButtonClass,
} from "../../components/auth/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { AuthHttpError, requestCode } from "../../lib/auth";

export default function PasswordlessLoginPage() {
  const navigate = useNavigate();
  const { loginWithCode } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleRequest(evt: FormEvent) {
    evt.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await requestCode(email, "PasswordlessLogin");
      setInfo("Se a conta existir, um código foi enviado para o e-mail.");
      setStep("confirm");
    } catch (err) {
      setError(
        err instanceof AuthHttpError ? err.message : "Erro ao solicitar código.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(evt: FormEvent) {
    evt.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await loginWithCode(email, code);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof AuthHttpError ? err.message : "Código inválido.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Entrar com e-mail"
      subtitle="Receba um código no seu e-mail e entre sem senha"
      footer={
        <>
          <Link to="/auth/login" className="text-red-400 hover:text-red-300">
            Voltar para o login
          </Link>
        </>
      }
    >
      {step === "request" ? (
        <form onSubmit={handleRequest} className="flex flex-col gap-4">
          <AuthField label="E-mail" htmlFor="email">
            <input
              id="email"
              type="email"
              required
              className={authInputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </AuthField>
          <AuthError message={error} />
          <button type="submit" className={authButtonClass} disabled={busy}>
            {busy ? "Enviando..." : "Enviar código"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {info ? (
            <div
              className="px-3 py-2 border border-emerald-700 bg-emerald-900/30 text-emerald-300"
              style={{ fontSize: 12 }}
            >
              {info}
            </div>
          ) : null}
          <AuthField label="Código" htmlFor="code">
            <input
              id="code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              className={authInputClass}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </AuthField>
          <AuthError message={error} />
          <button type="submit" className={authButtonClass} disabled={busy}>
            {busy ? "Entrando..." : "Entrar"}
          </button>
          <button
            type="button"
            onClick={() => setStep("request")}
            className={authSecondaryButtonClass}
          >
            Usar outro e-mail
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
