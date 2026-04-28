import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, {
  AuthError,
  AuthField,
  authButtonClass,
  authInputClass,
} from "../../components/auth/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { AuthHttpError } from "../../lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(evt: FormEvent) {
    evt.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      const message =
        err instanceof AuthHttpError
          ? err.status === 401
            ? "E-mail ou senha inválidos."
            : err.message
          : "Não foi possível conectar ao servidor.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Acesse sua conta SoledGG"
      footer={
        <div className="flex flex-col gap-2">
          <span>
            Ainda não tem conta?{" "}
            <Link to="/auth/register" className="text-red-400 hover:text-red-300">
              Criar conta
            </Link>
          </span>
          <Link
            to="/"
            className="text-neutral-400 hover:text-white"
            style={{ letterSpacing: "0.06em" }}
          >
            Continuar sem login
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        <AuthField label="Senha" htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            className={authInputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </AuthField>

        <AuthError message={error} />

        <button type="submit" className={authButtonClass} disabled={submitting}>
          {submitting ? "Entrando..." : "Entrar"}
        </button>

        <div className="flex items-center justify-between">
          <Link
            to="/auth/passwordless"
            className="text-neutral-400 hover:text-white"
            style={{ fontSize: 12 }}
          >
            Entrar com código por e-mail
          </Link>
          <Link
            to="/auth/forgot-password"
            className="text-neutral-400 hover:text-white"
            style={{ fontSize: 12 }}
          >
            Esqueci a senha
          </Link>
        </div>

        <div className="flex items-center gap-3 my-1">
          <div className="flex-1 h-px bg-neutral-800" />
          <span
            className="text-neutral-600"
            style={{ fontSize: 10, letterSpacing: "0.12em" }}
          >
            OU
          </span>
          <div className="flex-1 h-px bg-neutral-800" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled
            title="Em breve"
            aria-label="Continuar com Discord"
            className="flex items-center justify-center h-11 rounded-lg transition-opacity disabled:opacity-90 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#5865F2" }}
          >
            <DiscordIcon />
          </button>
          <button
            type="button"
            disabled
            title="Em breve"
            aria-label="Continuar com Google"
            className="flex items-center justify-center h-11 rounded-lg transition-opacity disabled:opacity-90 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#E8EAED" }}
          >
            <GoogleIcon />
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}

function DiscordIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
      <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3a13.94 13.94 0 0 0-.62 1.265 18.27 18.27 0 0 0-5.487 0A13.39 13.39 0 0 0 9.83 3a19.74 19.74 0 0 0-3.76 1.37C2.61 9.46 1.69 14.42 2.15 19.31a19.9 19.9 0 0 0 6.06 3.04c.49-.66.92-1.36 1.29-2.1a12.9 12.9 0 0 1-2.03-.97c.17-.12.34-.25.5-.38 3.93 1.81 8.18 1.81 12.06 0 .17.13.33.26.5.38-.65.38-1.33.71-2.03.97.37.74.8 1.44 1.29 2.1a19.86 19.86 0 0 0 6.07-3.04c.54-5.66-.92-10.57-3.85-14.94ZM9.5 16.34c-1.18 0-2.16-1.08-2.16-2.41 0-1.33.95-2.41 2.16-2.41 1.21 0 2.18 1.09 2.16 2.41 0 1.33-.95 2.41-2.16 2.41Zm5 0c-1.18 0-2.16-1.08-2.16-2.41 0-1.33.95-2.41 2.16-2.41 1.21 0 2.18 1.09 2.16 2.41 0 1.33-.95 2.41-2.16 2.41Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}
