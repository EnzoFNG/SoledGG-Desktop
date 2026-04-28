/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface SoledGGWindowApi {
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<boolean>;
  close: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  onMaximizeChanged: (cb: (maximized: boolean) => void) => () => void;
}

interface SoledGGAuthApi {
  save: (token: string) => Promise<boolean>;
  load: () => Promise<string | null>;
  clear: () => Promise<boolean>;
}

interface SoledGGLolSummoner {
  summonerName: string;
  summonerLevel?: number;
  puuid?: string;
  region?: string;
}

interface SoledGGLolApi {
  getSummoner: () => Promise<SoledGGLolSummoner | null>;
}

interface SoledGGBridge {
  platform: NodeJS.Platform;
  versions: NodeJS.ProcessVersions;
  send: (channel: string, payload: unknown) => void;
  invoke: (channel: string, payload: unknown) => Promise<unknown>;
  window: SoledGGWindowApi;
  auth?: SoledGGAuthApi;
  lol?: SoledGGLolApi;
}

declare global {
  interface Window {
    soledgg?: SoledGGBridge;
  }
}

export {};
