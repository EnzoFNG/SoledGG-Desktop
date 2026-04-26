import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const STORAGE_KEY = "soledgg.favorites";

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFavorites(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

export function isFavorite(id: string): boolean {
  return readFavorites().includes(id);
}

export function getFavorites(): string[] {
  return readFavorites();
}

export function toggleFavorite(id: string): boolean {
  const list = readFavorites();
  const idx = list.indexOf(id);
  if (idx >= 0) {
    list.splice(idx, 1);
    writeFavorites(list);
    return false;
  }
  list.push(id);
  writeFavorites(list);
  return true;
}

interface FavoriteButtonProps {
  guideId: string;
  size?: number;
}

export default function FavoriteButton({ guideId, size = 16 }: FavoriteButtonProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isFavorite(guideId));
  }, [guideId]);

  const onClick = () => {
    const next = toggleFavorite(guideId);
    setActive(next);
  };

  return (
    <button
      onClick={onClick}
      title={active ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 10px",
        background: active ? "rgba(229,6,47,0.12)" : "var(--neutral-800)",
        border: `1px solid ${active ? "var(--red-600)" : "var(--neutral-700)"}`,
        color: active ? "var(--red-400)" : "var(--neutral-400)",
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        fontFamily: "var(--font-body)",
      }}
    >
      <Heart
        width={size}
        height={size}
        strokeWidth={1.5}
        style={{ fill: active ? "var(--red-500)" : "transparent" }}
      />
      {active ? "Salvo" : "Salvar"}
    </button>
  );
}

