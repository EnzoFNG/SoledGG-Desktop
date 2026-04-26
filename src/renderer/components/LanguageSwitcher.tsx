import { useEffect, useState } from "react";

export type LanguageCode = "pt-BR" | "en-US";

const STORAGE_KEY = "soledgg.language";

export function getStoredLanguage(): LanguageCode {
  if (typeof window === "undefined") return "pt-BR";
  const stored = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
  return stored === "en-US" ? "en-US" : "pt-BR";
}

interface FlagProps {
  size?: number;
}

// Bandeira do Brasil em SVG (sem depender de emoji do sistema).
function BrFlag({ size = 18 }: FlagProps) {
  return (
    <svg viewBox="0 0 28 20" width={size} height={(size * 20) / 28} aria-hidden focusable="false">
      <rect width="28" height="20" fill="#009C3B" />
      <polygon points="14,2 26,10 14,18 2,10" fill="#FFDF00" />
      <circle cx="14" cy="10" r="4" fill="#002776" />
      <path
        d="M10.2 10.2 Q14 8.2 17.8 10.2"
        stroke="#fff"
        strokeWidth="0.6"
        fill="none"
      />
    </svg>
  );
}

// Bandeira dos EUA em SVG.
function UsFlag({ size = 18 }: FlagProps) {
  const stripe = 20 / 13;
  const stripes = Array.from({ length: 13 }, (_, i) => (
    <rect
      key={i}
      x={0}
      y={i * stripe}
      width={28}
      height={stripe}
      fill={i % 2 === 0 ? "#B22234" : "#FFFFFF"}
    />
  ));
  return (
    <svg viewBox="0 0 28 20" width={size} height={(size * 20) / 28} aria-hidden focusable="false">
      {stripes}
      <rect x={0} y={0} width={11} height={stripe * 7} fill="#3C3B6E" />
    </svg>
  );
}

export default function LanguageSwitcher() {
  const [language, setLanguage] = useState<LanguageCode>(() => getStoredLanguage());

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
    // Notifica o app para que telas que escutem possam atualizar (i18n futuro).
    window.dispatchEvent(new CustomEvent("soledgg:language", { detail: language }));
  }, [language]);

  const toggle = () => setLanguage((l) => (l === "pt-BR" ? "en-US" : "pt-BR"));

  return (
    <div className="no-drag">
      <button
        onClick={toggle}
        title={language === "pt-BR" ? "Mudar para Inglês (US)" : "Switch to Portuguese (BR)"}
        aria-label={language === "pt-BR" ? "Idioma: Português (BR)" : "Language: English (US)"}
        className="flex items-center justify-center transition-colors"
        style={{
          width: 32,
          height: 24,
          background: "transparent",
          border: "1px solid var(--neutral-800)",
          borderRadius: "var(--radius-sm)",
          cursor: "pointer",
          padding: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "var(--neutral-600)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--neutral-800)";
        }}
      >
        {language === "pt-BR" ? <BrFlag size={18} /> : <UsFlag size={18} />}
      </button>
    </div>
  );
}
