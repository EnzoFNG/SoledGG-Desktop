import { useState } from "react";
import { getChampionIconUrl } from "../lib/champions";

interface Props {
  championId: string;
  size?: number;
  showName?: boolean;
}

export default function ChampionIcon({ championId, size = 40, showName = false }: Props) {
  const [errored, setErrored] = useState(false);
  const initials = championId.slice(0, 3).toUpperCase();

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        style={{
          width: size,
          height: size,
          background: "var(--neutral-900)",
          border: "1px solid var(--neutral-700)",
          borderRadius: "var(--radius-sm)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--neutral-500)",
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: Math.max(10, size / 4),
        }}
      >
        {errored ? (
          initials
        ) : (
          <img
            src={getChampionIconUrl(championId)}
            alt={championId}
            width={size}
            height={size}
            onError={() => setErrored(true)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </div>
      {showName && (
        <span
          style={{
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
            maxWidth: size + 16,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {championId.toUpperCase().slice(0, 10)}
        </span>
      )}
    </div>
  );
}
