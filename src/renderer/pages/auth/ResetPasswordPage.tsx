import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
} from "../../components/auth/AuthLayout";
import { AuthHttpError, resetPassword } from "../../lib/auth";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(evt: FormEvent) {
    evt.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetPassword(email, code, password);
      navigate("/auth/login", { replace: true });
    } catch (err) {
      setError(
        err instanceof AuthHttpError ? err.message : "Erro ao redefinir senha.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Redefinir senha"
      subtitle="Insira o código recebido e a nova senha"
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
        <AuthField
          label="Nova senha"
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

        <AuthError message={error} />
        <button type="submit" className={authButtonClass} disabled={busy}>
          {busy ? "Salvando..." : "Redefinir senha"}
        </button>
      </form>
    </AuthLayout>
  );
}
