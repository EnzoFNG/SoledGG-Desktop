import { useEffect, useState } from "react";
import type { PhaseId, StatusId } from "./champions";
import {
  listSoloMatchupGuides,
  lookupBotLaneMatchupGuide,
  lookupSoloMatchupGuide,
  viewSoloMatchupGuide,
  type ApiBotLanePhase,
  type ApiBuildItem,
  type ApiBuildSummonerSpell,
  type ApiEnemyCooldown,
  type ApiMatchupBuild,
  type ApiMatchupMasterySection,
  type ApiMatchupRunes,
  type ApiPowerSpike,
  type ApiRuneEntry,
  type ApiSituationalEntry,
  type ApiSituationalRuneEntry,
  type ApiSoloPhase,
  type ApiWaveManagement,
  type BotLaneMatchupGuideView,
  type SoloMatchupGuideView,
} from "./api";

export type LaneType = "TOP" | "JUNGLE" | "MID" | "ADC" | "SUPPORT" | "BOTLANE";

export type PhaseState = "neutral" | "behind" | "even" | "ahead";

export type PowerSpikeSide = "ally" | "enemy";

export interface GuideItem {
  id: string;
  name: string;
  iconUrl?: string;
}

export interface GuideRune {
  id: string;
  name: string;
  iconUrl?: string;
  tree?: string;
}

export interface GuideSummonerSpell {
  id: string;
  name: string;
  iconUrl?: string;
}

export interface GuideSituationalEntry {
  item: GuideItem;
  when?: string;
  priority: number;
}

export interface GuideSituationalRuneEntry {
  rune: GuideRune;
  when?: string;
  priority: number;
}

export interface GuideBuild {
  starter: GuideItem[];
  core: GuideItem[];
  boots?: GuideItem;
  buildPath: GuideItem[];
  situational: GuideSituationalEntry[];
  summoners: GuideSummonerSpell[];
  skillPriority: ("Q" | "W" | "E")[];
  skillOrder: ("Q" | "W" | "E" | "R")[];
  winRatePct?: number;
  matches?: number;
}

export interface GuideRunes {
  primaryTree: string;
  primary: GuideRune[];
  secondaryTree: string;
  secondary: GuideRune[];
  shards: string[];
  situational: GuideSituationalRuneEntry[];
  winRatePct?: number;
  matches?: number;
}

export interface GuideMasterySection {
  title: string;
  content: string;
  bullets?: string[];
}

export interface GuidePhase {
  id: PhaseId;
  state: PhaseState;
  description: string;
  /** Resumo curto da fase (1-2 linhas) usado como dica rápida no overlay. */
  summary?: string;
  key_points: string[];
  common_mistakes: string[];
  combo_sequence?: string;
  item_tip?: string;
  adc_focus?: string;
  support_focus?: string;
}

export interface GuidePowerSpike {
  side: PowerSpikeSide;
  when: string;
  note?: string;
}

export interface GuideEnemyCooldown {
  spell: string;
  cooldownSeconds: number;
  note?: string;
  iconUrl?: string;
}

export interface GuideWaveManagement {
  level1?: string;
  preRecall?: string;
  freezeCondition?: string;
  crashTiming?: string;
  notes: string[];
}

export interface Guide {
  id: string;
  championId: string;
  enemyChampionId: string;
  allyPartnerId?: string;
  enemyPartnerId?: string;
  role: LaneType;
  difficulty: number;
  patch: string;
  winRate?: number;
  pickRate?: number;
  status: StatusId;
  summary: string;
  tips: string[];
  phases: GuidePhase[];
  mastery: GuideMasterySection[];
  build?: GuideBuild;
  runes?: GuideRunes;
  powerSpikes: GuidePowerSpike[];
  enemyCooldowns: GuideEnemyCooldown[];
  waveManagement?: GuideWaveManagement;
}

// =====================================================================
// Mapping helpers
// =====================================================================

const ROLE_MAP: Record<string, LaneType> = {
  Top: "TOP",
  Jungle: "JUNGLE",
  Mid: "MID",
  Middle: "MID",
  Adc: "ADC",
  ADC: "ADC",
  Bottom: "ADC",
  Support: "SUPPORT",
  Utility: "SUPPORT",
};

const STATUS_MAP: Record<string, StatusId> = {
  Draft: "draft",
  PendingReview: "pending_review",
  Approved: "approved",
  Outdated: "outdated",
  Deprecated: "deprecated",
};

const PHASE_MAP: Record<string, PhaseId> = {
  Level1: "early",
  Level2: "early",
  Level3: "early",
  EarlyGame: "early",
  MidGame: "mid",
  LateGame: "late",
  Teamfight: "teamfight",
};

function mapRole(value: string | undefined): LaneType {
  if (!value) return "MID";
  return ROLE_MAP[value] ?? (value.toUpperCase() as LaneType);
}

function mapStatus(value: string | undefined): StatusId {
  if (!value) return "draft";
  return STATUS_MAP[value] ?? "draft";
}

function mapPhaseId(value: string): PhaseId {
  return PHASE_MAP[value] ?? "early";
}

const PHASE_STATE_MAP: Record<string, PhaseState> = {
  Neutral: "neutral",
  Behind: "behind",
  Even: "even",
  Ahead: "ahead",
};

function mapPhaseState(value: string | undefined): PhaseState {
  if (!value) return "neutral";
  return PHASE_STATE_MAP[value] ?? "neutral";
}

function mapPowerSpikeSide(value: string | undefined): PowerSpikeSide {
  return value?.toLowerCase() === "enemy" ? "enemy" : "ally";
}

function mapItem(it: ApiBuildItem): GuideItem {
  return { id: it.id, name: it.name, iconUrl: it.iconUrl ?? undefined };
}

function mapSummoner(it: ApiBuildSummonerSpell): GuideSummonerSpell {
  return { id: it.id, name: it.name, iconUrl: it.iconUrl ?? undefined };
}

function mapRune(r: ApiRuneEntry): GuideRune {
  return {
    id: r.id,
    name: r.name,
    iconUrl: r.iconUrl ?? undefined,
    tree: r.tree ?? undefined,
  };
}

function mapBuild(b?: ApiMatchupBuild | null): GuideBuild | undefined {
  if (!b) return undefined;
  return {
    starter: b.starter.map(mapItem),
    core: b.core.map(mapItem),
    boots: b.boots ? mapItem(b.boots) : undefined,
    buildPath: (b.buildPath ?? b.core).map(mapItem),
    situational: b.situational.map(mapSituationalEntry),
    summoners: b.summoners.map(mapSummoner),
    skillPriority: b.skillPriority as ("Q" | "W" | "E")[],
    skillOrder: b.skillOrder as ("Q" | "W" | "E" | "R")[],
    winRatePct: b.winRate ?? undefined,
    matches: b.matches ?? undefined,
  };
}

function mapSituationalEntry(s: ApiSituationalEntry): GuideSituationalEntry {
  return {
    item: mapItem(s.item),
    when: s.when ?? undefined,
    priority: s.priority,
  };
}

function mapPowerSpike(p: ApiPowerSpike): GuidePowerSpike {
  return {
    side: mapPowerSpikeSide(p.side),
    when: p.when,
    note: p.note ?? undefined,
  };
}

function mapEnemyCooldown(c: ApiEnemyCooldown): GuideEnemyCooldown {
  return {
    spell: c.spell,
    cooldownSeconds: c.cooldownSeconds,
    note: c.note ?? undefined,
    iconUrl: c.iconUrl ?? undefined,
  };
}

function mapWaveManagement(w?: ApiWaveManagement | null): GuideWaveManagement | undefined {
  if (!w) return undefined;
  return {
    level1: w.level1 ?? undefined,
    preRecall: w.preRecall ?? undefined,
    freezeCondition: w.freezeCondition ?? undefined,
    crashTiming: w.crashTiming ?? undefined,
    notes: w.notes ?? [],
  };
}

function mapRunes(r?: ApiMatchupRunes | null): GuideRunes | undefined {
  if (!r) return undefined;
  return {
    primaryTree: r.primaryTree,
    primary: r.primary.map(mapRune),
    secondaryTree: r.secondaryTree,
    secondary: r.secondary.map(mapRune),
    shards: r.shards,
    situational: (r.situational ?? []).map(mapSituationalRuneEntry),
    winRatePct: r.winRate ?? undefined,
    matches: r.matches ?? undefined,
  };
}

function mapSituationalRuneEntry(s: ApiSituationalRuneEntry): GuideSituationalRuneEntry {
  return {
    rune: mapRune(s.rune),
    when: s.when ?? undefined,
    priority: s.priority,
  };
}

function mapMastery(sections: ApiMatchupMasterySection[]): GuideMasterySection[] {
  return sections.map((s) => ({
    title: s.title,
    content: s.content,
    bullets: s.bullets,
  }));
}

function mapSoloPhase(p: ApiSoloPhase): GuidePhase {
  return {
    id: mapPhaseId(p.phaseType),
    state: mapPhaseState(p.phaseState),
    description: p.description,
    summary: p.summary ?? undefined,
    key_points: p.keyPoints ?? [],
    common_mistakes: p.commonMistakes ?? [],
    combo_sequence: p.comboSequence ?? undefined,
    item_tip: p.itemTip ?? undefined,
  };
}

function mapBotPhase(p: ApiBotLanePhase): GuidePhase {
  return {
    ...mapSoloPhase(p),
    adc_focus: p.adcFocus ?? undefined,
    support_focus: p.supportFocus ?? undefined,
  };
}

export function mapSoloGuide(view: SoloMatchupGuideView): Guide {
  return {
    id: view.id,
    championId: view.championRiotKey,
    enemyChampionId: view.enemyChampionRiotKey,
    role: mapRole(view.role),
    difficulty: view.difficulty,
    patch: view.patch,
    winRate: view.winRate ?? undefined,
    pickRate: view.pickRate ?? undefined,
    status: mapStatus(view.status),
    summary: view.summary,
    tips: view.tips ?? [],
    phases: (view.phases ?? []).map(mapSoloPhase),
    mastery: mapMastery(view.masterySections ?? []),
    build: mapBuild(view.build),
    runes: mapRunes(view.runes),
    powerSpikes: (view.powerSpikes ?? []).map(mapPowerSpike),
    enemyCooldowns: (view.enemyCooldowns ?? []).map(mapEnemyCooldown),
    waveManagement: mapWaveManagement(view.waveManagement),
  };
}

export function mapBotGuide(view: BotLaneMatchupGuideView): Guide {
  return {
    id: view.id,
    championId: view.allyAdcRiotKey,
    allyPartnerId: view.allySupportRiotKey,
    enemyChampionId: view.enemyAdcRiotKey,
    enemyPartnerId: view.enemySupportRiotKey,
    role: "BOTLANE",
    difficulty: view.difficulty,
    patch: view.patch,
    winRate: view.winRate ?? undefined,
    pickRate: view.pickRate ?? undefined,
    status: mapStatus(view.status),
    summary: view.summary,
    tips: view.tips ?? [],
    phases: (view.phases ?? []).map(mapBotPhase),
    mastery: mapMastery(view.masterySections ?? []),
    build: mapBuild(view.build),
    runes: mapRunes(view.runes),
    powerSpikes: (view.powerSpikes ?? []).map(mapPowerSpike),
    enemyCooldowns: (view.enemyCooldowns ?? []).map(mapEnemyCooldown),
    waveManagement: mapWaveManagement(view.waveManagement),
  };
}

// =====================================================================
// Hooks
// =====================================================================

export interface AsyncResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useSoloGuide(id: string | null): AsyncResult<Guide> {
  const [state, setState] = useState<AsyncResult<Guide>>({
    data: null,
    loading: !!id,
    error: null,
  });

  useEffect(() => {
    if (!id) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    viewSoloMatchupGuide(id)
      .then((res) => {
        if (cancelled) return;
        setState({ data: mapSoloGuide(res.data), loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: String(err?.message ?? err) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return state;
}

export function useSoloGuideByMatchup(
  championRiotKey: string | null,
  enemyChampionRiotKey: string | null,
  role: string | null,
): AsyncResult<Guide> {
  const [state, setState] = useState<AsyncResult<Guide>>({
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!championRiotKey || !enemyChampionRiotKey || !role) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    lookupSoloMatchupGuide(championRiotKey, enemyChampionRiotKey, role)
      .then((res) => {
        if (cancelled) return;
        setState({
          data: res ? mapSoloGuide(res.data) : null,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: String(err?.message ?? err) });
      });
    return () => {
      cancelled = true;
    };
  }, [championRiotKey, enemyChampionRiotKey, role]);

  return state;
}

export function useBotGuideByMatchup(
  allyAdc: string | null,
  allySupport: string | null,
  enemyAdc: string | null,
  enemySupport: string | null,
): AsyncResult<Guide> {
  const [state, setState] = useState<AsyncResult<Guide>>({
    data: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!allyAdc || !allySupport || !enemyAdc || !enemySupport) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    lookupBotLaneMatchupGuide(allyAdc, allySupport, enemyAdc, enemySupport)
      .then((res) => {
        if (cancelled) return;
        setState({
          data: res ? mapBotGuide(res.data) : null,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: String(err?.message ?? err) });
      });
    return () => {
      cancelled = true;
    };
  }, [allyAdc, allySupport, enemyAdc, enemySupport]);

  return state;
}

export interface SoloGuideListItem {
  id: string;
  championId: string;
  championName: string;
  enemyChampionId: string;
  enemyChampionName: string;
  role: LaneType;
  difficulty: number;
  patch: string;
  winRate: number;
  status: StatusId;
  summary: string;
}

export function useSoloGuidesList(): AsyncResult<SoloGuideListItem[]> {
  const [state, setState] = useState<AsyncResult<SoloGuideListItem[]>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    listSoloMatchupGuides(1, 100)
      .then((res) => {
        if (cancelled) return;
        const items: SoloGuideListItem[] = res.data.items.map((g) => ({
          id: g.id,
          championId: g.championRiotKey,
          championName: g.championName,
          enemyChampionId: g.enemyChampionRiotKey,
          enemyChampionName: g.enemyChampionName,
          role: mapRole(g.role),
          difficulty: g.difficulty,
          patch: g.patch,
          winRate: g.winRate ?? 0,
          status: mapStatus(g.status),
          summary: "",
        }));
        setState({ data: items, loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error: String(err?.message ?? err) });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

// =====================================================================
// Fast tip helper (driven by the loaded guide; falls back to generic).
// =====================================================================

export interface FastTip {
  level: number;
  text: string;
  phase: PhaseId;
}

const LEVEL_TO_PHASE = (level: number): PhaseId => {
  if (level <= 5) return "early";
  if (level <= 10) return "mid";
  if (level <= 15) return "late";
  return "teamfight";
};

const GENERIC_LEVEL_TIPS: Record<number, string> = {
  1: "Foque em last hit. Não tome trade desnecessário no nível 1.",
  2: "Spike de nível 2: quem subir primeiro tem vantagem de all-in.",
  3: "Nível 3: kit completo. Avalie um trade longo se tiver wave a favor.",
  4: "Empurre para chegar no 6 antes do oponente sempre que possível.",
  5: "Cuide dos ganks: visão no rio antes de empurrar.",
  6: "ULT disponível. Force pressão ou rotacione para drake/herald.",
  7: "Procure prio para o primeiro objetivo (drake/herald).",
  8: "Spike de itens. Olhe seu gold e force trade depois do recall.",
  9: "Wave management para back com 2 itens.",
  10: "Comece a jogar como grupo. Evite morrer 1v1 sem visão.",
  11: "Olhe timer do baron. Pressão lateral pode forçar erros.",
  12: "Mantenha visão profunda no lado do baron/elder.",
  13: "Side lane com TP pronto pode ganhar a partida.",
  14: "Não dê pickoff. Movimente em grupo perto de objetivo.",
  15: "Spike de 3 itens. Force teamfight com vantagem numérica.",
  16: "Foque alvos prioritários. Não se exponha sem frontline.",
  17: "Elder/baron decide o jogo. Posicione bem antes de iniciar.",
  18: "Full build. Capitalize qualquer pickoff para fechar.",
};

export function getFastTipForLevel(guide: Guide | undefined | null, level: number): FastTip {
  const phase = LEVEL_TO_PHASE(level);
  const phaseData = guide?.phases.find((p) => p.id === phase);
  const matchupTip =
    phaseData?.key_points?.[
      Math.max(0, (level - 1) % (phaseData.key_points.length || 1))
    ];

  return {
    level,
    phase,
    text: matchupTip ?? GENERIC_LEVEL_TIPS[level] ?? "Mantenha visão e wave control.",
  };
}

// Normaliza nome vindo do Live Client (ex.: "Kai'Sa", "Lee Sin", "Miss Fortune")
// para o Riot key usado no backend e nos mocks (ex.: "Kaisa", "LeeSin",
// "MissFortune"). Também cobre overrides como "MonkeyKing" -> "Wukong" e
// já aceita aliases que cheguem normalizados.
const LIVE_NAME_OVERRIDES: Record<string, string> = {
  MonkeyKing: "Wukong",
  Wukong: "Wukong",
  "Aurelion Sol": "AurelionSol",
  "Cho'Gath": "Chogath",
  Chogath: "Chogath",
  "Dr. Mundo": "DrMundo",
  DrMundo: "DrMundo",
  "Jarvan IV": "JarvanIV",
  JarvanIV: "JarvanIV",
  "Kai'Sa": "Kaisa",
  Kaisa: "Kaisa",
  "Kha'Zix": "Khazix",
  Khazix: "Khazix",
  "Kog'Maw": "KogMaw",
  KogMaw: "KogMaw",
  LeBlanc: "Leblanc",
  Leblanc: "Leblanc",
  "Lee Sin": "LeeSin",
  LeeSin: "LeeSin",
  "Master Yi": "MasterYi",
  MasterYi: "MasterYi",
  "Miss Fortune": "MissFortune",
  MissFortune: "MissFortune",
  "Nunu & Willump": "Nunu",
  Nunu: "Nunu",
  "Rek'Sai": "RekSai",
  RekSai: "RekSai",
  "Renata Glasc": "Renata",
  Renata: "Renata",
  Shyvana: "Shyvana",
  "Tahm Kench": "TahmKench",
  TahmKench: "TahmKench",
  "Twisted Fate": "TwistedFate",
  TwistedFate: "TwistedFate",
  "Vel'Koz": "Velkoz",
  Velkoz: "Velkoz",
  "Xin Zhao": "XinZhao",
  XinZhao: "XinZhao",
};

export function liveClientNameToRiotKey(name?: string): string | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  if (!trimmed) return undefined;
  const direct = LIVE_NAME_OVERRIDES[trimmed];
  if (direct) return direct;
  // Fallback genérico: remove apóstrofos, pontos, espaços e mantém o restante
  // como o Riot key (funciona para "Garen" -> "Garen", "Aatrox" -> "Aatrox",
  // assim como "Bel'Veth" -> "BelVeth").
  return trimmed.replace(/['.\s]/g, "");
}
