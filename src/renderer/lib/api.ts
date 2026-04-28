const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "https://api.5.161.52.206.sslip.io";

import { getDataSource } from "./dataSource";
import * as m from "./mockApi";

const isMock = () => getDataSource() === "mock";

export interface MainResponse<T> {
  message: string;
  data: T;
  errors: Array<{ key: string; message: string }>;
  correlationId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface Champion {
  id: string;
  riotKey: string;
  name: string;
  primaryRole: string;
  iconUrl?: string | null;
}

// ===== Build / Runes / Mastery shared types =====
export interface ApiBuildItem {
  id: string;
  name: string;
  iconUrl?: string | null;
}
export interface ApiBuildSummonerSpell {
  id: string;
  name: string;
  iconUrl?: string | null;
}
export interface ApiSituationalEntry {
  item: ApiBuildItem;
  when?: string | null;
  priority: number;
}
export interface ApiMatchupBuild {
  starter: ApiBuildItem[];
  core: ApiBuildItem[];
  boots?: ApiBuildItem | null;
  buildPath?: ApiBuildItem[] | null;
  situational: ApiSituationalEntry[];
  summoners: ApiBuildSummonerSpell[];
  skillPriority: string[];
  skillOrder: string[];
  winRate?: number | null;
  matches?: number | null;
}
export interface ApiRuneEntry {
  id: string;
  name: string;
  iconUrl?: string | null;
  tree?: string | null;
}
export interface ApiSituationalRuneEntry {
  rune: ApiRuneEntry;
  when?: string | null;
  priority: number;
}
export interface ApiMatchupRunes {
  primaryTree: string;
  primary: ApiRuneEntry[];
  secondaryTree: string;
  secondary: ApiRuneEntry[];
  shards: string[];
  situational?: ApiSituationalRuneEntry[] | null;
  winRate?: number | null;
  matches?: number | null;
}
export interface ApiMatchupMasterySection {
  title: string;
  content: string;
  bullets: string[];
}

export interface ApiPowerSpike {
  side: string;
  when: string;
  note?: string | null;
}

export interface ApiEnemyCooldown {
  spell: string;
  cooldownSeconds: number;
  note?: string | null;
  iconUrl?: string | null;
}

export interface ApiWaveManagement {
  level1?: string | null;
  preRecall?: string | null;
  freezeCondition?: string | null;
  crashTiming?: string | null;
  notes: string[];
}

// ===== Solo guides =====
export interface ApiSoloPhase {
  id: string;
  phaseType: string;
  phaseState: string;
  title: string;
  description: string;
  /** Resumo curto da fase (1-2 linhas) usado pelo overlay como dica rápida. */
  summary?: string | null;
  keyPoints: string[];
  commonMistakes: string[];
  comboSequence?: string | null;
  itemTip?: string | null;
  sortOrder: number;
}

export interface SoloMatchupGuideListItem {
  id: string;
  championId: string;
  championRiotKey: string;
  championName: string;
  enemyChampionId: string;
  enemyChampionRiotKey: string;
  enemyChampionName: string;
  role: string;
  patch: string;
  difficulty: number;
  winRate?: number | null;
  status: string;
  version: number;
}

export interface SoloMatchupGuideView extends SoloMatchupGuideListItem {
  summary: string;
  pickRate?: number | null;
  isReviewedByExpert: boolean;
  build?: ApiMatchupBuild | null;
  runes?: ApiMatchupRunes | null;
  masterySections: ApiMatchupMasterySection[];
  tips: string[];
  powerSpikes: ApiPowerSpike[];
  enemyCooldowns: ApiEnemyCooldown[];
  waveManagement?: ApiWaveManagement | null;
  phases: ApiSoloPhase[];
}

// ===== Bot lane guides =====
export interface ApiBotLanePhase extends ApiSoloPhase {
  adcFocus?: string | null;
  supportFocus?: string | null;
}

export interface BotLaneMatchupGuideListItem {
  id: string;
  allyAdcId: string;
  allyAdcRiotKey: string;
  allyAdcName: string;
  allySupportId: string;
  allySupportRiotKey: string;
  allySupportName: string;
  enemyAdcId: string;
  enemyAdcRiotKey: string;
  enemyAdcName: string;
  enemySupportId: string;
  enemySupportRiotKey: string;
  enemySupportName: string;
  patch: string;
  difficulty: number;
  winRate?: number | null;
  status: string;
  version: number;
}

export interface BotLaneMatchupGuideView extends BotLaneMatchupGuideListItem {
  summary: string;
  pickRate?: number | null;
  isReviewedByExpert: boolean;
  build?: ApiMatchupBuild | null;
  runes?: ApiMatchupRunes | null;
  masterySections: ApiMatchupMasterySection[];
  tips: string[];
  powerSpikes: ApiPowerSpike[];
  enemyCooldowns: ApiEnemyCooldown[];
  waveManagement?: ApiWaveManagement | null;
  phases: ApiBotLanePhase[];
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<MainResponse<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`Falha ao chamar ${path}: ${res.status}`);
  return (await res.json()) as MainResponse<T>;
}

export async function tryApiFetch<T>(path: string, init?: RequestInit): Promise<MainResponse<T> | null> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Falha ao chamar ${path}: ${res.status}`);
  return (await res.json()) as MainResponse<T>;
}

export const listChampions = (page = 1, pageSize = 200) =>
  isMock()
    ? m.mockListChampions(page, pageSize)
    : apiFetch<PaginatedResponse<Champion>>(`/api/champions?page=${page}&pageSize=${pageSize}`);

export const lookupChampionByKey = (riotKey: string) =>
  isMock()
    ? m.mockLookupChampionByKey(riotKey)
    : tryApiFetch<Champion>(`/api/champions/by-key/${encodeURIComponent(riotKey)}`);

export const listSoloMatchupGuides = (page = 1, pageSize = 50) =>
  isMock()
    ? m.mockListSoloMatchupGuides(page, pageSize)
    : apiFetch<PaginatedResponse<SoloMatchupGuideListItem>>(
        `/api/solo-matchup-guides?page=${page}&pageSize=${pageSize}`,
      );

export const viewSoloMatchupGuide = (id: string) =>
  isMock()
    ? m.mockViewSoloMatchupGuide(id)
    : apiFetch<SoloMatchupGuideView>(`/api/solo-matchup-guides/${id}`);

export const lookupSoloMatchupGuide = (
  championRiotKey: string,
  enemyChampionRiotKey: string,
  role: string,
) =>
  isMock()
    ? m.mockLookupSoloMatchupGuide(championRiotKey, enemyChampionRiotKey, role)
    : tryApiFetch<SoloMatchupGuideView>(
        `/api/solo-matchup-guides/by-matchup?championRiotKey=${encodeURIComponent(championRiotKey)}&enemyChampionRiotKey=${encodeURIComponent(enemyChampionRiotKey)}&role=${encodeURIComponent(role)}`,
      );

export const listBotLaneMatchupGuides = (page = 1, pageSize = 50) =>
  isMock()
    ? m.mockListBotLaneMatchupGuides(page, pageSize)
    : apiFetch<PaginatedResponse<BotLaneMatchupGuideListItem>>(
        `/api/bot-lane-matchup-guides?page=${page}&pageSize=${pageSize}`,
      );

export const viewBotLaneMatchupGuide = (id: string) =>
  isMock()
    ? m.mockViewBotLaneMatchupGuide(id)
    : apiFetch<BotLaneMatchupGuideView>(`/api/bot-lane-matchup-guides/${id}`);

export const lookupBotLaneMatchupGuide = (
  allyAdcRiotKey: string,
  allySupportRiotKey: string,
  enemyAdcRiotKey: string,
  enemySupportRiotKey: string,
) =>
  isMock()
    ? m.mockLookupBotLaneMatchupGuide(
        allyAdcRiotKey,
        allySupportRiotKey,
        enemyAdcRiotKey,
        enemySupportRiotKey,
      )
    : tryApiFetch<BotLaneMatchupGuideView>(
        `/api/bot-lane-matchup-guides/by-matchup?allyAdcRiotKey=${encodeURIComponent(allyAdcRiotKey)}&allySupportRiotKey=${encodeURIComponent(allySupportRiotKey)}&enemyAdcRiotKey=${encodeURIComponent(enemyAdcRiotKey)}&enemySupportRiotKey=${encodeURIComponent(enemySupportRiotKey)}`,
      );

