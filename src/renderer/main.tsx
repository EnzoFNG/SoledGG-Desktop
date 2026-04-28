import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import AppShell from "./components/AppShell";
import HomePage from "./pages/HomePage";
import GuidesPage from "./pages/GuidesPage";
import SoloLanePage from "./pages/SoloLanePage";
import BotLanePage from "./pages/BotLanePage";
import OverlayPage from "./pages/OverlayPage";
import OverlayWindowPage from "./pages/OverlayWindowPage";
import PostGamePage from "./pages/PostGamePage";
import AdminPage from "./pages/AdminPage";
import PreferencesPage from "./pages/PreferencesPage";
import SubscriptionPage from "./pages/SubscriptionPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import PasswordlessLoginPage from "./pages/auth/PasswordlessLoginPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import { AuthProvider } from "./context/AuthContext";
import RequireAuth from "./context/RequireAuth";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <Routes>
          {/* Janela de overlay roda standalone, sem AppShell ou auth. */}
          <Route path="/overlay-window" element={<OverlayWindowPage />} />

          {/* Rotas de autenticação (sem AppShell, sem guard). */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
          <Route path="/auth/passwordless" element={<PasswordlessLoginPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

          {/* Rotas principais: app acessível sem login por padrão. */}
          <Route
            path="/*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/guides" element={<GuidesPage />} />
                  <Route path="/solo-lane" element={<SoloLanePage />} />
                  <Route path="/bot-lane" element={<BotLanePage />} />
                  <Route path="/overlay" element={<OverlayPage />} />
                  <Route path="/post-game" element={<PostGamePage />} />
                  <Route
                    path="/admin"
                    element={
                      <RequireAuth authorize={(a) => a.role === "Admin"}>
                        <AdminPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/preferences" element={<PreferencesPage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                </Routes>
              </AppShell>
            }
          />
        </Routes>
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>
);
