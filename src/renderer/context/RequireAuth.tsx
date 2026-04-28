import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Loading from "../components/Loading";

const isDev = !!import.meta.env.DEV;

interface RequireAuthProps {
  children: ReactNode;
  /** Função para autorizar com base no usuário (ex.: somente Admin). */
  authorize?: (state: ReturnType<typeof useAuth>) => boolean;
  /** Para onde redirecionar quando não autorizado (default `/`). */
  unauthorizedRedirect?: string;
}

export default function RequireAuth({
  children,
  authorize,
  unauthorizedRedirect = "/",
}: RequireAuthProps) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === "loading") {
    return <Loading />;
  }

  // DEV: se houver override de role (ex.: Ativar Admin), permite acessar
  // áreas autorizadas mesmo sem login real.
  const devRoleBypass = isDev && auth.devRoleOverride !== null;

  if (auth.status !== "authenticated" && !devRoleBypass) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (authorize && !authorize(auth)) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return <>{children}</>;
}
