import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  description?: string;
}

export default function PageHero({ eyebrow, title, accent, description }: PageHeroProps) {
  return (
    <div className="space-y-2">
      <p
        style={{
          fontWeight: 600,
          fontSize: 11,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "var(--red-500)",
          fontFamily: "var(--font-body)",
        }}
      >
        — {eyebrow}
      </p>
      <h1
        style={{
          fontFamily: "var(--font-headline)",
          fontWeight: 700,
          fontSize: 42,
          lineHeight: 0.85,
          letterSpacing: "-0.03em",
          textTransform: "uppercase",
          color: "#fff",
        }}
      >
        {title}
        {accent && (
          <>
            <br />
            <span style={{ color: "var(--red-500)" }}>{accent}</span>
          </>
        )}
      </h1>
      {description && (
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.6,
            color: "var(--neutral-500)",
            fontFamily: "var(--font-body)",
            maxWidth: 460,
            marginTop: 8,
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
}
