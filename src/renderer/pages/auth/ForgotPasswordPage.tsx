import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
} from "../../components/auth/AuthLayout";
import { AuthHttpError, requestCode } from "../../lib/auth";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(evt: FormEvent) {
    evt.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await requestCode(email, "PasswordReset");
      navigate(`/auth/reset-password?email=${encodeURIComponent(email)}`, {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof AuthHttpError ? err.message : "Erro ao solicitar código.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Esqueci a senha"
      subtitle="Enviaremos um código para redefinir sua senha"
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
        <AuthError message={error} />
        <button type="submit" className={authButtonClass} disabled={busy}>
          {busy ? "Enviando..." : "Enviar código"}
        </button>
      </form>
    </AuthLayout>
  );
}
