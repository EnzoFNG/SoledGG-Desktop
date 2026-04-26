import { Star } from "lucide-react";

interface DifficultyRatingProps {
  rating: number; // 1..5
  size?: number;
  showLabel?: boolean;
}

const LABELS = ["Trivial", "Facil", "Medio", "Dificil", "Extremo"];

export default function DifficultyRating({
  rating,
  size = 14,
  showLabel = true,
}: DifficultyRatingProps) {
  const safe = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => {
          const active = i <= safe;
          return (
            <Star
              key={i}
              width={size}
              height={size}
              strokeWidth={1.5}
              style={{
                color: active ? "var(--red-500)" : "var(--neutral-700)",
                fill: active ? "var(--red-500)" : "transparent",
              }}
            />
          );
        })}
      </div>
      {showLabel && (
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
          }}
        >
          {LABELS[safe - 1]}
        </span>
      )}
    </div>
  );
}

