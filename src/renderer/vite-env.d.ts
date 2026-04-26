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

interface SoledGGBridge {
  platform: NodeJS.Platform;
  versions: NodeJS.ProcessVersions;
  send: (channel: string, payload: unknown) => void;
  invoke: (channel: string, payload: unknown) => Promise<unknown>;
  window: SoledGGWindowApi;
}

declare global {
  interface Window {
    soledgg?: SoledGGBridge;
  }
}

export {};
