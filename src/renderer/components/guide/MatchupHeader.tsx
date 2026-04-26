import { Swords, TrendingUp, Users } from "lucide-react";
import ChampionIcon from "../ChampionIcon";
import DifficultyRating from "./DifficultyRating";
import StatusBadge from "./StatusBadge";
import type { Guide } from "../../lib/guides";

interface Props {
  guide: Guide;
  isBotLane?: boolean;
}

const nameStyle: React.CSSProperties = {
  fontFamily: "var(--font-headline)",
  fontWeight: 700,
  fontSize: 14,
  textTransform: "uppercase",
  letterSpacing: "-0.01em",
  color: "#fff",
};

const vsLabelStyle: React.CSSProperties = {
  fontFamily: "var(--font-headline)",
  fontWeight: 700,
  fontSize: 12,
  letterSpacing: "0.1em",
  color: "var(--neutral-600)",
  textTransform: "uppercase",
};

export default function MatchupHeader({ guide, isBotLane = false }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center gap-8 md:gap-14">
        {isBotLane ? (
          <>
            <div className="flex items-center gap-2">
              <ChampionIcon championId={guide.championId} size={72} />
              {guide.allyPartnerId && (
                <ChampionIcon championId={guide.allyPartnerId} size={56} />
              )}
            </div>
            <div className="flex flex-col items-center gap-2">
              <Swords width={28} height={28} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
              <span style={vsLabelStyle}>VS</span>
            </div>
            <div className="flex items-center gap-2">
              <ChampionIcon championId={guide.enemyChampionId} size={72} />
              {guide.enemyPartnerId && (
                <ChampionIcon championId={guide.enemyPartnerId} size={56} />
              )}
            </div>
          </>
        ) : (
          <>
            <div className="text-center space-y-2">
              <ChampionIcon championId={guide.championId} size={88} />
              <p style={nameStyle}>{guide.championId}</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Swords width={28} height={28} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
              <span style={vsLabelStyle}>VS</span>
            </div>
            <div className="text-center space-y-2">
              <ChampionIcon championId={guide.enemyChampionId} size={88} />
              <p style={nameStyle}>{guide.enemyChampionId}</p>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <StatusBadge status={guide.status} patch={guide.patch} />
        <DifficultyRating rating={guide.difficulty} />
        {guide.winRate !== undefined && (
          <div className="flex items-center gap-1.5">
            <TrendingUp width={14} height={14} style={{ color: "#22C55E" }} strokeWidth={1.5} />
            <span style={{ fontWeight: 700, fontSize: 13, color: "#22C55E" }}>
              {guide.winRate.toFixed(1)}%
            </span>
            <span style={{ fontSize: 12, color: "var(--neutral-600)", fontFamily: "var(--font-body)" }}>
              WR
            </span>
          </div>
        )}
        {guide.pickRate !== undefined && (
          <div className="flex items-center gap-1.5">
            <Users width={14} height={14} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
            <span style={{ fontWeight: 700, fontSize: 13, color: "#fff" }}>
              {guide.pickRate.toFixed(1)}%
            </span>
            <span style={{ fontSize: 12, color: "var(--neutral-600)", fontFamily: "var(--font-body)" }}>
              Pick
            </span>
          </div>
        )}
      </div>

      {guide.summary && (
        <div
          className="max-w-2xl mx-auto p-4"
          style={{ background: "rgba(229,6,47,0.06)", borderLeft: "2px solid var(--red-600)" }}
        >
          <p
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--red-500)",
              fontFamily: "var(--font-body)",
              marginBottom: 8,
            }}
          >
            TL;DR
          </p>
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.6,
              color: "var(--neutral-400)",
              fontFamily: "var(--font-body)",
            }}
          >
            {guide.summary}
          </p>
        </div>
      )}
    </div>
  );
}
