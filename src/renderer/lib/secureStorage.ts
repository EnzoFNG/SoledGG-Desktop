/**
 * Wrapper para o IPC `auth:*` exposto via preload. Em DEV no navegador puro
 * (sem Electron), faz fallback para localStorage para não quebrar a UI.
 */
const LS_KEY = "soledgg.refreshToken.fallback";

export async function saveRefreshToken(token: string): Promise<void> {
  const bridge = window.soledgg?.auth;
  if (bridge) {
    await bridge.save(token);
    return;
  }
  try {
    localStorage.setItem(LS_KEY, token);
  } catch {
    // ignore
  }
}

export async function loadRefreshToken(): Promise<string | null> {
  const bridge = window.soledgg?.auth;
  if (bridge) {
    return bridge.load();
  }
  try {
    return localStorage.getItem(LS_KEY);
  } catch {
    return null;
  }
}

export async function clearRefreshToken(): Promise<void> {
  const bridge = window.soledgg?.auth;
  if (bridge) {
    await bridge.clear();
    return;
  }
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    // ignore
  }
}
