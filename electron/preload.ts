import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("soledgg", {
  platform: process.platform,
  versions: process.versions,
  send: (channel: string, payload: unknown) => ipcRenderer.send(channel, payload),
  invoke: (channel: string, payload: unknown) => ipcRenderer.invoke(channel, payload),
});
