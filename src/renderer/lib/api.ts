const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:5080";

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

export interface SoloMatchupGuide {
  id: string;
  championId: string;
  enemyChampionId: string;
  role: string;
  patch: string;
  difficulty: number;
  status: string;
  version: number;
}

export interface BotLaneMatchupGuide {
  id: string;
  allyAdcId: string;
  allySupportId: string;
  enemyAdcId: string;
  enemySupportId: string;
  patch: string;
  difficulty: number;
  status: string;
  version: number;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<MainResponse<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`Falha ao chamar ${path}: ${res.status}`);
  return (await res.json()) as MainResponse<T>;
}

export const listChampions = (page = 1, pageSize = 50) =>
  apiFetch<PaginatedResponse<Champion>>(`/api/champions?page=${page}&pageSize=${pageSize}`);

export const listSoloMatchupGuides = (page = 1, pageSize = 20) =>
  apiFetch<PaginatedResponse<SoloMatchupGuide>>(`/api/solo-matchup-guides?page=${page}&pageSize=${pageSize}`);

export const listBotLaneMatchupGuides = (page = 1, pageSize = 20) =>
  apiFetch<PaginatedResponse<BotLaneMatchupGuide>>(`/api/bot-lane-matchup-guides?page=${page}&pageSize=${pageSize}`);

