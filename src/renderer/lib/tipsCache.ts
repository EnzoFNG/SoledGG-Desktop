import {
  lookupSoloMatchupGuide,
  lookupBotLaneMatchupGuide,
  type BotLaneMatchupGuideView,
  type SoloMatchupGuideView,
} from "./api";
import {
  mapBotGuide,
  mapSoloGuide,
  type Guide,
  type GuidePhase,
} from "./guides";
import type { OverlayShellTip } from "../components/overlay/OverlayShell";

// =====================================================================
// In-memory cache: avoids re-hitting the API once a matchup is locked.
// Key shape: "solo|<champion>|<enemy>|<role>" or "bot|<adc>|<sup>|<eAdc>|<eSup>".
// =====================================================================

interface CacheEntry {
  guide: Guide;
  /** Pre-computed tip pool, ready to be picked by selectTipForState. */
  tips: OverlayShellTip[];
  /** Up to 3 short bullets shown during champion-select. */
  preGameTips: OverlayShellTip[];
  fetchedAt: number;
}

const TTL_MS = 60 * 60 * 1000; // 1h
const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<CacheEntry | null>>();

function makeSoloKey(champion: string, enemy: string, role: string): string {
  return `solo|${champion.toLowerCase()}|${enemy.toLowerCase()}|${role.toLowerCase()}`;
}

function makeBotKey(
  adc: string,
  sup: string,
  eAdc: string,
  eSup: string,
): string {
  return `bot|${adc.toLowerCase()}|${sup.toLowerCase()}|${eAdc.toLowerCase()}|${eSup.toLowerCase()}`;
}

function isFresh(entry: CacheEntry): boolean {
  return Date.now() - entry.fetchedAt < TTL_MS;
}

// =====================================================================
// Tip extraction: turns a Guide into a flat list of short, focused micro-tips.
// =====================================================================

function shorten(text: string, max = 140): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return trimmed.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function buildTipsFromGuide(guide: Guide): {
  tips: OverlayShellTip[];
  preGameTips: OverlayShellTip[];
} {
  const tips: OverlayShellTip[] = [];

  // Phase-derived tips with explicit level ranges.
  for (const phase of guide.phases) {
    const phaseLabel = labelForPhase(phase);
    for (const point of phase.key_points ?? []) {
      tips.push({
        text: shorten(point),
        phase: phaseLabel,
        level: levelHintForPhase(phase),
      });
    }
    for (const mistake of phase.common_mistakes ?? []) {
      tips.push({
        text: shorten(`Evite: ${mistake}`),
        phase: phaseLabel,
        level: levelHintForPhase(phase),
        trigger: "gold-behind",
      });
    }
  }

  // Top-level guide tips (generic).
  for (const t of guide.tips ?? []) {
    tips.push({ text: shorten(t) });
  }

  // Champion-select bullets: prefer summary + first key point of the early phase.
  const earlyPhase = guide.phases.find((p) => p.id === "early");
  const preGameTips: OverlayShellTip[] = [];
  if (guide.summary) {
    preGameTips.push({
      text: shorten(guide.summary, 110),
      trigger: "champ-select",
    });
  }
  for (const kp of earlyPhase?.key_points ?? []) {
    if (preGameTips.length >= 3) break;
    preGameTips.push({ text: shorten(kp, 110), trigger: "champ-select" });
  }
  // Fallback: top-level tips.
  if (preGameTips.length < 3) {
    for (const t of guide.tips ?? []) {
      if (preGameTips.length >= 3) break;
      preGameTips.push({ text: shorten(t, 110), trigger: "champ-select" });
    }
  }

  return { tips, preGameTips: preGameTips.slice(0, 3) };
}

function labelForPhase(p: GuidePhase): string {
  switch (p.id) {
    case "early":
      return "Early";
    case "mid":
      return "Mid";
    case "late":
      return "Late";
    case "teamfight":
      return "Teamfight";
    default:
      return p.id;
  }
}

function levelHintForPhase(p: GuidePhase): number | undefined {
  switch (p.id) {
    case "early":
      return 3;
    case "mid":
      return 9;
    case "late":
      return 13;
    case "teamfight":
      return 16;
    default:
      return undefined;
  }
}

function levelToPhaseId(level: number): GuidePhase["id"] {
  if (level <= 5) return "early";
  if (level <= 10) return "mid";
  if (level <= 15) return "late";
  return "teamfight";
}

// =====================================================================
// Public API
// =====================================================================

export async function preloadSoloMatchup(
  championRiotKey: string,
  enemyChampionRiotKey: string,
  role: string,
): Promise<CacheEntry | null> {
  const key = makeSoloKey(championRiotKey, enemyChampionRiotKey, role);
  const cached = cache.get(key);
  if (cached && isFresh(cached)) return cached;

  const pending = inflight.get(key);
  if (pending) return pending;

  const promise = lookupSoloMatchupGuide(
    championRiotKey,
    enemyChampionRiotKey,
    role,
  )
    .then((res: { data: SoloMatchupGuideView } | null) => {
      if (!res) return null;
      const guide = mapSoloGuide(res.data);
      const { tips, preGameTips } = buildTipsFromGuide(guide);
      const entry: CacheEntry = {
        guide,
        tips,
        preGameTips,
        fetchedAt: Date.now(),
      };
      cache.set(key, entry);
      return entry;
    })
    .catch(() => null)
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
}

export async function preloadBotMatchup(
  allyAdc: string,
  allySupport: string,
  enemyAdc: string,
  enemySupport: string,
): Promise<CacheEntry | null> {
  const key = makeBotKey(allyAdc, allySupport, enemyAdc, enemySupport);
  const cached = cache.get(key);
  if (cached && isFresh(cached)) return cached;

  const pending = inflight.get(key);
  if (pending) return pending;

  const promise = lookupBotLaneMatchupGuide(
    allyAdc,
    allySupport,
    enemyAdc,
    enemySupport,
  )
    .then((res: { data: BotLaneMatchupGuideView } | null) => {
      if (!res) return null;
      const guide = mapBotGuide(res.data);
      const { tips, preGameTips } = buildTipsFromGuide(guide);
      const entry: CacheEntry = {
        guide,
        tips,
        preGameTips,
        fetchedAt: Date.now(),
      };
      cache.set(key, entry);
      return entry;
    })
    .catch(() => null)
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
}

export function getCachedSoloMatchup(
  championRiotKey: string,
  enemyChampionRiotKey: string,
  role: string,
): CacheEntry | null {
  const entry = cache.get(makeSoloKey(championRiotKey, enemyChampionRiotKey, role));
  return entry && isFresh(entry) ? entry : null;
}

export interface TipSelectionContext {
  level?: number;
  goldDiff?: number;
  /** Forced trigger: useful when champ-select fires before level info exists. */
  trigger?: OverlayShellTip["trigger"];
}

/**
 * Picks the most relevant micro-tip for the current match state.
 * Priority order:
 *   1. Forced trigger (champ-select).
 *   2. Strong gold diff (>= 800g) -> tip flagged with gold-behind/gold-ahead.
 *   3. Level-up trigger -> first tip matching the current phase/level.
 *   4. Generic fallback from the pool.
 */
export function selectTipForState(
  entry: CacheEntry,
  ctx: TipSelectionContext,
): OverlayShellTip | null {
  if (ctx.trigger === "champ-select") {
    return entry.preGameTips[0] ?? entry.tips[0] ?? null;
  }

  const phaseId = ctx.level !== undefined ? levelToPhaseId(ctx.level) : undefined;
  const phaseLabel = phaseId ? labelForPhase({ id: phaseId } as GuidePhase) : undefined;

  // Gold-diff aware tip.
  if (typeof ctx.goldDiff === "number" && Math.abs(ctx.goldDiff) >= 800) {
    const wantedTrigger: OverlayShellTip["trigger"] =
      ctx.goldDiff < 0 ? "gold-behind" : "gold-ahead";
    const candidates = entry.tips.filter((t) =>
      wantedTrigger === "gold-behind"
        ? t.trigger === "gold-behind" || /(safe|recue|defensiv|cuidado|evite)/i.test(t.text)
        : /(force|all-?in|pressione|abuse|spike)/i.test(t.text),
    );
    const phaseFiltered = phaseLabel
      ? candidates.filter((t) => t.phase === phaseLabel)
      : candidates;
    const pick = (phaseFiltered[0] ?? candidates[0]);
    if (pick) {
      return { ...pick, trigger: wantedTrigger, level: ctx.level };
    }
  }

  // Level-up: first tip in the matching phase.
  if (phaseLabel) {
    const phaseTip = entry.tips.find((t) => t.phase === phaseLabel);
    if (phaseTip) {
      return { ...phaseTip, level: ctx.level, trigger: "level-up" };
    }
  }

  return entry.tips[0] ?? null;
}

export function clearTipsCache() {
  cache.clear();
  inflight.clear();
}
