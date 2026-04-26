/**
 * Toggle runtime para escolher de onde os dados do app vêm.
 * Persistido em localStorage para sobreviver entre sessões.
 *
 * - "api"  -> chama o backend (VITE_API_URL ou fallback de produção)
 * - "mock" -> usa os fixtures locais em `mockApi.ts`, ótimo para dev offline
 *             e para validar UI sem depender do backend.
 */
export type DataSource = "api" | "mock";

const STORAGE_KEY = "soledgg.dataSource";

let current: DataSource = readInitial();
const listeners = new Set<(value: DataSource) => void>();

function readInitial(): DataSource {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "mock" || raw === "api") return raw;
  } catch {
    // localStorage indisponível (SSR / sandbox) -> usa default
  }
  return "api";
}

export function getDataSource(): DataSource {
  return current;
}

export function setDataSource(value: DataSource) {
  if (current === value) return;
  current = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // ignore
  }
  for (const l of listeners) l(value);
}

export function subscribeDataSource(cb: (value: DataSource) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
