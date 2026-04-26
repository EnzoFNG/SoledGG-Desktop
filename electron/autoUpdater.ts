import { app, dialog } from "electron";
import electronUpdater from "electron-updater";

const { autoUpdater } = electronUpdater;

// Verifica novas versões a cada 2h enquanto o app estiver aberto.
const CHECK_INTERVAL_MS = 2 * 60 * 60 * 1000;

let configured = false;
// Origem do último check: 'manual' mostra dialogos extras (ex.: "ja esta na ultima versao").
let lastCheckSource: "auto" | "manual" = "auto";

export function setupAutoUpdater() {
  if (!app.isPackaged) {
    console.log("[autoUpdater] Pulando em modo de desenvolvimento.");
    return;
  }

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.logger = console as any;

  autoUpdater.on("update-available", async (info) => {
    const result = await dialog.showMessageBox({
      type: "info",
      title: "Atualização disponível",
      message: `Uma nova versão (${info.version}) do SoledGG está disponível.`,
      detail: "Deseja baixar agora?",
      buttons: ["Baixar", "Mais tarde"],
      defaultId: 0,
      cancelId: 1,
    });
    if (result.response === 0) {
      autoUpdater.downloadUpdate().catch((err) => {
        console.error("[autoUpdater] downloadUpdate error", err);
      });
    }
  });

  autoUpdater.on("update-not-available", async (info) => {
    if (lastCheckSource === "manual") {
      await dialog.showMessageBox({
        type: "info",
        title: "Tudo em dia",
        message: "Você já está na versão mais recente.",
        detail: `Versão atual: ${info.version}`,
        buttons: ["OK"],
      });
    }
  });

  autoUpdater.on("update-downloaded", async (info) => {
    const result = await dialog.showMessageBox({
      type: "info",
      title: "Atualização pronta",
      message: `A versão ${info.version} foi baixada.`,
      detail: "Deseja reiniciar e instalar agora?",
      buttons: ["Reiniciar e instalar", "Depois"],
      defaultId: 0,
      cancelId: 1,
    });
    if (result.response === 0) {
      autoUpdater.quitAndInstall();
    }
  });

  autoUpdater.on("error", async (err) => {
    console.error("[autoUpdater] erro:", err?.message ?? err);
    if (lastCheckSource === "manual") {
      await dialog.showMessageBox({
        type: "error",
        title: "Falha ao verificar atualizações",
        message: "Não foi possível verificar atualizações.",
        detail: err?.message ?? String(err),
        buttons: ["OK"],
      });
    }
  });

  configured = true;

  triggerCheck("auto");
  setInterval(() => triggerCheck("auto"), CHECK_INTERVAL_MS);
}

function triggerCheck(source: "auto" | "manual") {
  lastCheckSource = source;
  autoUpdater.checkForUpdates().catch((err) => {
    console.error("[autoUpdater] checkForUpdates error", err);
  });
}

/**
 * Disparado pelo botão "Verificar atualizações" na UI.
 * Em dev (app.isPackaged === false) retorna um payload informando que está
 * desabilitado para o renderer poder dar feedback ao usuário.
 */
export async function checkForUpdatesManual(): Promise<{
  ok: boolean;
  reason?: string;
  currentVersion: string;
}> {
  const currentVersion = app.getVersion();
  if (!app.isPackaged) {
    return {
      ok: false,
      reason: "Disponível apenas no app instalado.",
      currentVersion,
    };
  }
  if (!configured) {
    setupAutoUpdater();
  }
  triggerCheck("manual");
  return { ok: true, currentVersion };
}
