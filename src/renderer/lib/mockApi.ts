/**
 * Mock provider com dados estáticos para desenvolvimento offline e demos.
 *
 * Os guias completos vivem em `mockData/guides.json` e referenciam itens,
 * runas, summoner spells e campeões pelo id do catálogo (`mockData/catalog.ts`).
 * Aqui apenas hidratamos esses ids para o shape consumido por `api.ts`,
 * preservando ícones reais (Data Dragon / Community Dragon).
 */
import type {
  Champion,
  MainResponse,
  PaginatedResponse,
  ApiBuildItem,
  ApiBuildSummonerSpell,
  ApiMatchupBuild,
  ApiRuneEntry,
  ApiMatchupRunes,
  ApiSoloPhase,
  ApiBotLanePhase,
  SoloMatchupGuideListItem,
  SoloMatchupGuideView,
  BotLaneMatchupGuideListItem,
  BotLaneMatchupGuideView,
} from "./api";

import {
  ALL_CHAMPIONS,
  CHAMPIONS_MAP,
  ITEMS,
  RUNES,
  SPELLS,
} from "./mockData/catalog";
import guidesJson from "./mockData/guides.json";

const MOCK_DELAY_MS = 180;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));
}

function wrap<T>(data: T): MainResponse<T> {
  return {
    message: "OK (mock)",
    data,
    errors: [],
    correlationId: "mock",
  };
}

function paginate<T>(items: T[], page: number, pageSize: number): PaginatedResponse<T> {
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
  };
}

const CHAMPIONS: Champion[] = ALL_CHAMPIONS.map((c) => ({
  id: c.id,
  riotKey: c.riotKey,
  name: c.name,
  primaryRole: c.primaryRole,
  iconUrl: c.iconUrl,
}));

function champRef(riotKey: string) {
  const c = CHAMPIONS_MAP[riotKey];
  if (!c) throw new Error(`Mock: campeão "${riotKey}" não está no catálogo.`);
  return c;
}

type RawSituational = string | { itemId: string; when?: string; priority?: number };

interface RawBuild {
  starter: string[];
  core: string[];
  boots?: string;
  buildPath?: string[];
  situational: RawSituational[];
  summoners: string[];
  skillPriority: string[];
  skillOrder: string[];
  winRate?: number;
  matches?: number;
}

type RawSituationalRune = string | { runeId: string; when?: string; priority?: number };

interface RawRunes {
  primaryTree: string;
  primary: string[];
  secondaryTree: string;
  secondary: string[];
  shards: string[];
  situational?: RawSituationalRune[];
  winRate?: number;
  matches?: number;
}

interface RawMastery {
  title: string;
  content: string;
  bullets: string[];
}

interface RawPhase {
  phaseType: string;
  phaseState?: string;
  title: string;
  description: string;
  keyPoints: string[];
  commonMistakes: string[];
  comboSequence?: string;
  itemTip?: string;
  sortOrder: number;
  adcFocus?: string;
  supportFocus?: string;
}

interface RawPowerSpike { side: string; when: string; note?: string }
interface RawEnemyCooldown { spell: string; cooldownSeconds: number; note?: string; iconUrl?: string }
interface RawWaveManagement { level1?: string; preRecall?: string; freezeCondition?: string; crashTiming?: string; notes?: string[] }

interface RawSoloGuide {
  id: string;
  champion: string;
  enemy: string;
  role: string;
  difficulty: number;
  winRate: number;
  pickRate: number;
  isReviewedByExpert: boolean;
  summary: string;
  overlaySummary?: string;
  tips: string[];
  build: RawBuild;
  runes: RawRunes;
  masterySections: RawMastery[];
  phases: RawPhase[];
  powerSpikes?: RawPowerSpike[];
  enemyCooldowns?: RawEnemyCooldown[];
  waveManagement?: RawWaveManagement;
}

interface RawBotGuide {
  id: string;
  allyAdc: string;
  allySupport: string;
  enemyAdc: string;
  enemySupport: string;
  difficulty: number;
  winRate: number;
  pickRate: number;
  isReviewedByExpert: boolean;
  summary: string;
  overlaySummary?: string;
  tips: string[];
  build: RawBuild;
  runes: RawRunes;
  masterySections: RawMastery[];
  phases: RawPhase[];
  powerSpikes?: RawPowerSpike[];
  enemyCooldowns?: RawEnemyCooldown[];
  waveManagement?: RawWaveManagement;
}

interface RawGuides {
  patch: string;
  solo: RawSoloGuide[];
  bot: RawBotGuide[];
}

const RAW = guidesJson as RawGuides;

function itemRef(id: string): ApiBuildItem {
  const item = ITEMS[id];
  if (!item) throw new Error(`Mock: item "${id}" não está no catálogo.`);
  return { id: item.id, name: item.name, iconUrl: item.iconUrl };
}

function spellRef(id: string): ApiBuildSummonerSpell {
  const s = SPELLS[id];
  if (!s) throw new Error(`Mock: summoner spell "${id}" não está no catálogo.`);
  return { id: s.id, name: s.name, iconUrl: s.iconUrl };
}

function runeRef(id: string): ApiRuneEntry {
  const r = RUNES[id];
  if (!r) throw new Error(`Mock: runa "${id}" não está no catálogo.`);
  return { id: r.id, name: r.name, iconUrl: r.iconUrl, tree: r.tree };
}

function hydrateSituational(s: RawSituational, idx: number): import("./api").ApiSituationalEntry {
  if (typeof s === "string") {
    return { item: itemRef(s), when: null, priority: idx };
  }
  return {
    item: itemRef(s.itemId),
    when: s.when ?? null,
    priority: s.priority ?? idx,
  };
}

function hydrateBuild(b: RawBuild): ApiMatchupBuild {
  return {
    starter: b.starter.map(itemRef),
    core: b.core.map(itemRef),
    boots: b.boots ? itemRef(b.boots) : null,
    buildPath: b.buildPath ? b.buildPath.map(itemRef) : null,
    situational: b.situational.map(hydrateSituational),
    summoners: b.summoners.map(spellRef),
    skillPriority: b.skillPriority,
    skillOrder: b.skillOrder,
    winRate: b.winRate ?? null,
    matches: b.matches ?? null,
  };
}

function hydrateSituationalRune(s: RawSituationalRune, idx: number): import("./api").ApiSituationalRuneEntry {
  if (typeof s === "string") {
    return { rune: runeRef(s), when: null, priority: idx };
  }
  return {
    rune: runeRef(s.runeId),
    when: s.when ?? null,
    priority: s.priority ?? idx,
  };
}

function hydrateRunes(r: RawRunes): ApiMatchupRunes {
  return {
    primaryTree: r.primaryTree,
    primary: r.primary.map(runeRef),
    secondaryTree: r.secondaryTree,
    secondary: r.secondary.map(runeRef),
    shards: r.shards,
    situational: (r.situational ?? []).map(hydrateSituationalRune),
    winRate: r.winRate ?? null,
    matches: r.matches ?? null,
  };
}

function hydratePhase(p: RawPhase): ApiSoloPhase {
  return {
    id: `${p.phaseType}-${p.phaseState ?? "Neutral"}-${p.sortOrder}`,
    phaseType: p.phaseType,
    phaseState: p.phaseState ?? "Neutral",
    title: p.title,
    description: p.description,
    keyPoints: p.keyPoints,
    commonMistakes: p.commonMistakes,
    comboSequence: p.comboSequence ?? null,
    itemTip: p.itemTip ?? null,
    sortOrder: p.sortOrder,
  };
}

function hydrateBotPhase(p: RawPhase): ApiBotLanePhase {
  return {
    ...hydratePhase(p),
    adcFocus: p.adcFocus ?? null,
    supportFocus: p.supportFocus ?? null,
  };
}

function buildSoloTips(g: RawSoloGuide): string[] {
  const out: string[] = [];
  if (g.overlaySummary) out.push(g.overlaySummary);
  for (const t of g.tips) out.push(t);
  return out;
}

const SOLO_GUIDES: SoloMatchupGuideView[] = RAW.solo.map((g) => {
  const champ = champRef(g.champion);
  const enemy = champRef(g.enemy);
  return {
    id: g.id,
    championId: champ.id,
    championRiotKey: champ.riotKey,
    championName: champ.name,
    enemyChampionId: enemy.id,
    enemyChampionRiotKey: enemy.riotKey,
    enemyChampionName: enemy.name,
    role: g.role,
    patch: RAW.patch,
    difficulty: g.difficulty,
    winRate: g.winRate,
    pickRate: g.pickRate,
    status: "published",
    version: 1,
    isReviewedByExpert: g.isReviewedByExpert,
    summary: g.summary,
    tips: buildSoloTips(g),
    masterySections: g.masterySections,
    build: hydrateBuild(g.build),
    runes: hydrateRunes(g.runes),
    powerSpikes: (g.powerSpikes ?? []).map((p) => ({ side: p.side, when: p.when, note: p.note ?? null })),
    enemyCooldowns: (g.enemyCooldowns ?? []).map((c) => ({ spell: c.spell, cooldownSeconds: c.cooldownSeconds, note: c.note ?? null, iconUrl: c.iconUrl ?? null })),
    waveManagement: g.waveManagement
      ? { level1: g.waveManagement.level1 ?? null, preRecall: g.waveManagement.preRecall ?? null, freezeCondition: g.waveManagement.freezeCondition ?? null, crashTiming: g.waveManagement.crashTiming ?? null, notes: g.waveManagement.notes ?? [] }
      : null,
    phases: g.phases.map(hydratePhase),
  };
});

const BOT_GUIDES: BotLaneMatchupGuideView[] = RAW.bot.map((g) => {
  const allyAdc = champRef(g.allyAdc);
  const allySup = champRef(g.allySupport);
  const enemyAdc = champRef(g.enemyAdc);
  const enemySup = champRef(g.enemySupport);
  return {
    id: g.id,
    allyAdcId: allyAdc.id,
    allyAdcRiotKey: allyAdc.riotKey,
    allyAdcName: allyAdc.name,
    allySupportId: allySup.id,
    allySupportRiotKey: allySup.riotKey,
    allySupportName: allySup.name,
    enemyAdcId: enemyAdc.id,
    enemyAdcRiotKey: enemyAdc.riotKey,
    enemyAdcName: enemyAdc.name,
    enemySupportId: enemySup.id,
    enemySupportRiotKey: enemySup.riotKey,
    enemySupportName: enemySup.name,
    patch: RAW.patch,
    difficulty: g.difficulty,
    winRate: g.winRate,
    pickRate: g.pickRate,
    status: "published",
    version: 1,
    isReviewedByExpert: g.isReviewedByExpert,
    summary: g.summary,
    tips: g.overlaySummary ? [g.overlaySummary, ...g.tips] : g.tips,
    masterySections: g.masterySections,
    build: hydrateBuild(g.build),
    runes: hydrateRunes(g.runes),
    powerSpikes: (g.powerSpikes ?? []).map((p) => ({ side: p.side, when: p.when, note: p.note ?? null })),
    enemyCooldowns: (g.enemyCooldowns ?? []).map((c) => ({ spell: c.spell, cooldownSeconds: c.cooldownSeconds, note: c.note ?? null, iconUrl: c.iconUrl ?? null })),
    waveManagement: g.waveManagement
      ? { level1: g.waveManagement.level1 ?? null, preRecall: g.waveManagement.preRecall ?? null, freezeCondition: g.waveManagement.freezeCondition ?? null, crashTiming: g.waveManagement.crashTiming ?? null, notes: g.waveManagement.notes ?? [] }
      : null,
    phases: g.phases.map(hydrateBotPhase),
  };
});

export const mockListChampions = (page = 1, pageSize = 200) =>
  delay(wrap(paginate(CHAMPIONS, page, pageSize)));

export const mockLookupChampionByKey = (riotKey: string) => {
  const found = CHAMPIONS.find((c) => c.riotKey.toLowerCase() === riotKey.toLowerCase());
  return delay(found ? wrap(found) : null);
};

export const mockListSoloMatchupGuides = (page = 1, pageSize = 50) =>
  delay(wrap(paginate(SOLO_GUIDES.map(toSoloListItem), page, pageSize)));

export const mockViewSoloMatchupGuide = (id: string) => {
  const found = SOLO_GUIDES.find((g) => g.id === id);
  if (!found) throw new Error(`Mock: guia solo "${id}" não encontrado.`);
  return delay(wrap(found));
};

export const mockLookupSoloMatchupGuide = (
  championRiotKey: string,
  enemyChampionRiotKey: string,
  role: string,
) => {
  const found = SOLO_GUIDES.find(
    (g) =>
      g.championRiotKey.toLowerCase() === championRiotKey.toLowerCase() &&
      g.enemyChampionRiotKey.toLowerCase() === enemyChampionRiotKey.toLowerCase() &&
      g.role.toLowerCase() === role.toLowerCase(),
  );
  return delay(found ? wrap(found) : null);
};

export const mockListBotLaneMatchupGuides = (page = 1, pageSize = 50) =>
  delay(wrap(paginate(BOT_GUIDES.map(toBotListItem), page, pageSize)));

export const mockViewBotLaneMatchupGuide = (id: string) => {
  const found = BOT_GUIDES.find((g) => g.id === id);
  if (!found) throw new Error(`Mock: guia bot lane "${id}" não encontrado.`);
  return delay(wrap(found));
};

export const mockLookupBotLaneMatchupGuide = (
  allyAdcRiotKey: string,
  allySupportRiotKey: string,
  enemyAdcRiotKey: string,
  enemySupportRiotKey: string,
) => {
  const found = BOT_GUIDES.find(
    (g) =>
      g.allyAdcRiotKey.toLowerCase() === allyAdcRiotKey.toLowerCase() &&
      g.allySupportRiotKey.toLowerCase() === allySupportRiotKey.toLowerCase() &&
      g.enemyAdcRiotKey.toLowerCase() === enemyAdcRiotKey.toLowerCase() &&
      g.enemySupportRiotKey.toLowerCase() === enemySupportRiotKey.toLowerCase(),
  );
  return delay(found ? wrap(found) : null);
};

function toSoloListItem(g: SoloMatchupGuideView): SoloMatchupGuideListItem {
  const {
    summary: _s, pickRate: _p, isReviewedByExpert: _r,
    build: _b, runes: _ru, masterySections: _m, tips: _t, phases: _ph,
    ...rest
  } = g;
  return rest;
}

function toBotListItem(g: BotLaneMatchupGuideView): BotLaneMatchupGuideListItem {
  const {
    summary: _s, pickRate: _p, isReviewedByExpert: _r,
    build: _b, runes: _ru, masterySections: _m, tips: _t, phases: _ph,
    ...rest
  } = g;
  return rest;
}
