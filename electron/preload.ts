import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("soledgg", {
  platform: process.platform,
  versions: process.versions,
  send: (channel: string, payload: unknown) => ipcRenderer.send(channel, payload),
  invoke: (channel: string, payload: unknown) => ipcRenderer.invoke(channel, payload),
  window: {
    minimize: () => ipcRenderer.invoke("window:minimize"),
    toggleMaximize: () => ipcRenderer.invoke("window:toggle-maximize") as Promise<boolean>,
    close: () => ipcRenderer.invoke("window:close"),
    isMaximized: () => ipcRenderer.invoke("window:is-maximized") as Promise<boolean>,
    onMaximizeChanged: (cb: (maximized: boolean) => void) => {
      const listener = (_: unknown, value: boolean) => cb(value);
      ipcRenderer.on("window:maximize-changed", listener);
      return () => ipcRenderer.removeListener("window:maximize-changed", listener);
    },
  },
  game: {
    getStatus: () => ipcRenderer.invoke("game:get-status"),
    onStatus: (cb: (status: unknown) => void) => {
      const listener = (_: unknown, value: unknown) => cb(value);
      ipcRenderer.on("game:status", listener);
      return () => ipcRenderer.removeListener("game:status", listener);
    },
  },
  overlay: {
    toggle: () => ipcRenderer.invoke("overlay:toggle") as Promise<boolean>,
    close: () => ipcRenderer.invoke("overlay:close"),
    setIgnoreMouse: (ignore: boolean) =>
      ipcRenderer.invoke("overlay:set-ignore-mouse", ignore),
    minimize: () => ipcRenderer.invoke("overlay:minimize"),
    setCollapsed: (collapsed: boolean) =>
      ipcRenderer.invoke("overlay:set-collapsed", collapsed),
    getPosition: () =>
      ipcRenderer.invoke("overlay:get-position") as Promise<{
        x: number;
        y: number;
      }>,
    dragMove: (pos: { x: number; y: number }) =>
      ipcRenderer.send("overlay:drag-move", pos),
  },
  app: {
    getVersion: () => ipcRenderer.invoke("app:get-version") as Promise<string>,
    checkForUpdates: () =>
      ipcRenderer.invoke("app:check-for-updates") as Promise<{
        ok: boolean;
        reason?: string;
        currentVersion: string;
      }>,
  },
  auth: {
    save: (token: string) =>
      ipcRenderer.invoke("auth:save", token) as Promise<boolean>,
    load: () => ipcRenderer.invoke("auth:load") as Promise<string | null>,
    clear: () => ipcRenderer.invoke("auth:clear") as Promise<boolean>,
  },
  lol: {
    getSummoner: () =>
      ipcRenderer.invoke("lol:get-summoner") as Promise<{
        summonerName: string;
        summonerLevel?: number;
        puuid?: string;
        region?: string;
      } | null>,
  },
});

