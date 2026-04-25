import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter, Routes, Route, NavLink } from "react-router-dom";
import "./index.css";

import HomePage from "./pages/HomePage";
import GuidesPage from "./pages/GuidesPage";
import SoloLanePage from "./pages/SoloLanePage";
import BotLanePage from "./pages/BotLanePage";

function AppLayout({ children }: { children: React.ReactNode }) {
  const links = [
    { to: "/", label: "Início" },
    { to: "/guides", label: "Guias" },
    { to: "/solo-lane", label: "Solo Lane" },
    { to: "/bot-lane", label: "Bot Lane" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <nav className="container flex h-14 items-center gap-6">
          <span className="font-bold text-primary">SoledGG</span>
          <ul className="flex gap-4 text-sm text-muted-foreground">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end
                  className={({ isActive }) =>
                    isActive ? "text-foreground" : "hover:text-foreground transition"
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/solo-lane" element={<SoloLanePage />} />
          <Route path="/bot-lane" element={<BotLanePage />} />
        </Routes>
      </AppLayout>
    </HashRouter>
  </React.StrictMode>
);
