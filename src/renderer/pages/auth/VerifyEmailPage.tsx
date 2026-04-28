import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
  authSecondaryButtonClass,
} from "../../components/auth/AuthLayout";
import { AuthHttpError, confirmEmail, requestCode } from "../../lib/auth";

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(evt: FormEvent) {
    evt.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfo(null);
    try {
      await confirmEmail(email, code);
      navigate("/auth/login", { replace: true });
    } catch (err) {
      const message =
        err instanceof AuthHttpError ? err.message : "Código inválido.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      await requestCode(email, "EmailConfirmation");
      setInfo("Novo código enviado para o seu e-mail.");
    } catch (err) {
      setError(
        err instanceof AuthHttpError ? err.message : "Erro ao reenviar código.",
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout
      title="Confirmar e-mail"
      subtitle="Insira o código de 6 dígitos enviado para seu e-mail"
      footer={
        <>
          <Link to="/auth/login" className="text-red-400 hover:text-red-300">
            Voltar para o login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        {info ? (
          <div
            className="px-3 py-2 border border-emerald-700 bg-emerald-900/30 text-emerald-300"
            style={{ fontSize: 12 }}
          >
            {info}
          </div>
        ) : null}

        <button type="submit" className={authButtonClass} disabled={submitting}>
          {submitting ? "Confirmando..." : "Confirmar"}
        </button>

        <button
          type="button"
          onClick={handleResend}
          className={authSecondaryButtonClass}
          disabled={resending || !email}
        >
          {resending ? "Enviando..." : "Reenviar código"}
        </button>
      </form>
    </AuthLayout>
  );
}
