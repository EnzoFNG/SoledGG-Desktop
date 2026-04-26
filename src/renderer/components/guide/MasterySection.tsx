import { useState } from "react";
import { Brain, ChevronDown, ChevronUp } from "lucide-react";
import type { GuideMasterySection } from "../../lib/guides";

interface Props {
  championId: string;
  sections: GuideMasterySection[];
}

export default function MasterySection({ championId, sections }: Props) {
  const [open, setOpen] = useState<string | null>(sections[0]?.title ?? null);

  if (!sections.length) return null;

  return (
    <div
      style={{
        background: "var(--neutral-800)",
        border: "1px solid var(--neutral-700)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 2, background: "var(--red-600)" }} />
      <div className="px-5 pt-4 pb-2 flex items-center gap-2">
        <Brain width={16} height={16} style={{ color: "var(--red-500)" }} strokeWidth={1.5} />
        <h3
          style={{
            fontFamily: "var(--font-headline)",
            fontWeight: 700,
            fontSize: 16,
            textTransform: "uppercase",
            color: "#fff",
            letterSpacing: "-0.01em",
          }}
        >
          {championId} - Maestria
        </h3>
      </div>
      <div className="px-5 pb-5 space-y-2">
        {sections.map((section) => {
          const isOpen = open === section.title;
          return (
            <div
              key={section.title}
              style={{
                background: "var(--neutral-900)",
                border: "1px solid var(--neutral-700)",
                borderRadius: "var(--radius-sm)",
                overflow: "hidden",
              }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : section.title)}
                className="w-full flex items-center justify-between px-4 py-3"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-body)",
                }}
              >
                <span>{section.title}</span>
                {isOpen ? (
                  <ChevronUp width={14} height={14} style={{ color: "var(--neutral-500)" }} strokeWidth={1.5} />
                ) : (
                  <ChevronDown width={14} height={14} style={{ color: "var(--neutral-500)" }} strokeWidth={1.5} />
                )}
              </button>
              {isOpen && (
                <div className="px-4 pb-4 space-y-2">
                  <p
                    style={{
                      fontSize: 13,
                      color: "var(--neutral-400)",
                      fontFamily: "var(--font-body)",
                      lineHeight: 1.6,
                    }}
                  >
                    {section.content}
                  </p>
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-1.5 ml-5">
                      {section.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="list-disc"
                          style={{
                            fontSize: 13,
                            color: "var(--neutral-400)",
                            lineHeight: 1.5,
                            fontFamily: "var(--font-body)",
                          }}
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
