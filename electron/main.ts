import { app, BrowserWindow, globalShortcut, ipcMain, nativeImage, safeStorage, shell } from "electron";
import path from "node:path";
import { promises as fs } from "node:fs";
import { fileURLToPath } from "node:url";
import { startGameDetector, stopGameDetector, getCurrentStatus, getLcuSummoner } from "./gameDetector.js";
import { setupAutoUpdater, checkForUpdatesManual } from "./autoUpdater.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

process.env.APP_ROOT = path.join(__dirname, "..");
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
const BUILD_DIR = path.join(process.env.APP_ROOT, "build");

const iconPath =
  process.platform === "win32"
    ? path.join(BUILD_DIR, "icon.ico")
    : path.join(BUILD_DIR, "icon.png");
const appIcon = nativeImage.createFromPath(iconPath);

if (process.platform === "win32") {
  // Precisa bater com o appId do electron-builder (package.json -> build.appId)
  // para que o NSIS consiga atualizar a instalação existente.
  app.setAppUserModelId("gg.soled.app");
}

let mainWindow: BrowserWindow | null = null;
let overlayWindow: BrowserWindow | null = null;

function broadcastGameStatus(status: ReturnType<typeof getCurrentStatus>) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("game:status", status);
  }
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send("game:status", status);
  }
}

function createOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.show();
    return;
  }
  overlayWindow = new BrowserWindow({
    width: 260,
    height: 200,
    minWidth: 220,
    minHeight: 80,
    x: 12,
    y: 12,
    title: "SoledGG Overlay",
    icon: appIcon.isEmpty() ? undefined : appIcon,
    frame: false,
    transparent: true,
    resizable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    // Não roubar foco do jogo (essencial para overlays in-game)
    focusable: false,
    // Não aparecer no Alt+Tab (Windows)
    type: process.platform === "win32" ? "toolbar" : undefined,
    hasShadow: false,
    fullscreenable: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  // "screen-saver" é o nível mais alto suportado pelo Electron e funciona acima
  // de jogos em modo "Borderless / Fullscreen Windowed".
  // OBS: o League of Legends, quando configurado como "Fullscreen" (exclusivo),
  // NÃO permite overlays externos por causa do DirectX. Configure o cliente em
  // Configurações > Vídeo > Modo de Janela = "Sem Borda" (Borderless).
  overlayWindow.setAlwaysOnTop(true, "screen-saver", 1);
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Permitir cliques no jogo por baixo do overlay; o forward repassa hover para
  // o renderer poder reativar mouse em áreas interativas se necessário.
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });

  const overlayHash = "#/overlay-window";
  if (VITE_DEV_SERVER_URL) {
    overlayWindow.loadURL(`${VITE_DEV_SERVER_URL}${overlayHash}`);
    // DEV: DevTools do overlay em janela separada (não rouba foco do overlay).
    overlayWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    overlayWindow.loadFile(path.join(RENDERER_DIST, "index.html"), {
      hash: "/overlay-window",
    });
    // Em produção bloqueia DevTools no overlay também.
    overlayWindow.webContents.on("devtools-opened", () => {
      overlayWindow?.webContents.closeDevTools();
    });
  }

  overlayWindow.on("closed", () => {
    overlayWindow = null;
  });
}

function toggleOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    if (overlayWindow.isVisible()) overlayWindow.hide();
    else overlayWindow.show();
  } else {
    createOverlayWindow();
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 720,
    title: "SoledGG",
    icon: appIcon.isEmpty() ? undefined : appIcon,
    backgroundColor: "#0a0a0a",
    frame: false,
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "hidden",
    trafficLightPosition: { x: 14, y: 14 },
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  const broadcastMaximizeState = () => {
    if (!mainWindow) return;
    mainWindow.webContents.send("window:maximize-changed", mainWindow.isMaximized());
  };
  mainWindow.on("maximize", broadcastMaximizeState);
  mainWindow.on("unmaximize", broadcastMaximizeState);

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
    // DEV: abre DevTools automaticamente em painel lateral.
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, "index.html"));
  }

  // Em produção bloqueamos a abertura de DevTools (mesmo via menu/atalho do
  // sistema) para garantir que a release não exponha ferramentas de depuração.
  if (!VITE_DEV_SERVER_URL) {
    mainWindow.webContents.on("devtools-opened", () => {
      mainWindow?.webContents.closeDevTools();
    });
    return;
  }

  // DEV apenas: atalhos de DevTools/reload úteis durante o desenvolvimento.
  mainWindow.webContents.on("before-input-event", (_evt, input) => {
    if (input.type !== "keyDown") return;
    const isToggle =
      input.key === "F12" ||
      (input.control && input.shift && input.key.toLowerCase() === "i") ||
      (input.meta && input.alt && input.key.toLowerCase() === "i");
    if (isToggle) {
      mainWindow?.webContents.toggleDevTools();
    }
    if ((input.control || input.meta) && input.key.toLowerCase() === "r") {
      mainWindow?.webContents.reload();
    }
  });
}

ipcMain.handle("window:minimize", () => mainWindow?.minimize());
ipcMain.handle("window:toggle-maximize", () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
  return mainWindow.isMaximized();
});
ipcMain.handle("window:close", () => mainWindow?.close());
ipcMain.handle("window:is-maximized", () => mainWindow?.isMaximized() ?? false);

ipcMain.handle("game:get-status", () => getCurrentStatus());
ipcMain.handle("app:get-version", () => app.getVersion());
ipcMain.handle("app:check-for-updates", () => checkForUpdatesManual());
ipcMain.handle("overlay:toggle", () => {
  toggleOverlayWindow();
  return overlayWindow?.isVisible() ?? false;
});
ipcMain.handle("overlay:close", () => {
  overlayWindow?.close();
  return true;
});
ipcMain.handle("overlay:set-ignore-mouse", (_evt, ignore: boolean) => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.setIgnoreMouseEvents(!!ignore, { forward: true });
  }
  return true;
});
ipcMain.handle("overlay:minimize", () => {
  overlayWindow?.minimize();
  return true;
});
ipcMain.handle("overlay:set-collapsed", (_evt, collapsed: boolean) => {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    const [w] = overlayWindow.getSize();
    overlayWindow.setSize(w, collapsed ? 30 : 200);
  }
  return true;
});

// Drag manual: o renderer manda offset (mouse - posição da janela) ao
// pressionar e depois envia o destino calculado a cada move. Evita depender
// do -webkit-app-region: drag, que não funciona de forma confiável em
// janelas com transparent: true no Windows.
ipcMain.on("overlay:drag-move", (_evt, payload: { x: number; y: number }) => {
  if (!overlayWindow || overlayWindow.isDestroyed()) return;
  if (!payload || typeof payload.x !== "number" || typeof payload.y !== "number") return;
  overlayWindow.setPosition(Math.round(payload.x), Math.round(payload.y));
});

ipcMain.handle("overlay:get-position", () => {
  if (!overlayWindow || overlayWindow.isDestroyed()) return { x: 0, y: 0 };
  const [x, y] = overlayWindow.getPosition();
  return { x, y };
});

// ---------- Secure auth token storage (Electron safeStorage) ----------
const AUTH_STORE_PATH = path.join(app.getPath("userData"), "auth.bin");

ipcMain.handle("auth:save", async (_evt, token: string) => {
  if (typeof token !== "string" || token.length === 0) return false;
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const buf = safeStorage.encryptString(token);
      await fs.writeFile(AUTH_STORE_PATH, buf);
    } else {
      // Fallback: plain text in userData (still scoped to OS user).
      await fs.writeFile(AUTH_STORE_PATH, Buffer.from(`plain:${token}`, "utf8"));
    }
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle("auth:load", async () => {
  try {
    const buf = await fs.readFile(AUTH_STORE_PATH);
    if (buf.length > 6 && buf.subarray(0, 6).toString("utf8") === "plain:") {
      return buf.subarray(6).toString("utf8");
    }
    if (safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(buf);
    }
    return null;
  } catch {
    return null;
  }
});

ipcMain.handle("auth:clear", async () => {
  try {
    await fs.unlink(AUTH_STORE_PATH);
  } catch {
    // ignore
  }
  return true;
});

// ---------- LoL summoner detection ----------
ipcMain.handle("lol:get-summoner", () => getLcuSummoner());

app.whenReady().then(() => {
  createWindow();
  startGameDetector(broadcastGameStatus);
  globalShortcut.register("Control+Shift+O", toggleOverlayWindow);
  setupAutoUpdater();
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
  stopGameDetector();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
  mainWindow = null;
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
