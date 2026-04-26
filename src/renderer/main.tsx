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

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/solo-lane" element={<SoloLanePage />} />
          <Route path="/bot-lane" element={<BotLanePage />} />
          <Route path="/overlay" element={<OverlayPage />} />
          <Route path="/overlay-window" element={<OverlayWindowPage />} />
          <Route path="/post-game" element={<PostGamePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/preferences" element={<PreferencesPage />} />
          <Route path="/subscription" element={<SubscriptionPage />} />
        </Routes>
      </AppShell>
    </HashRouter>
  </React.StrictMode>
);
