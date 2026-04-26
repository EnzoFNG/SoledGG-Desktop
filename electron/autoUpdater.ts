import { app, dialog } from "electron";
import electronUpdater from "electron-updater";

const { autoUpdater } = electronUpdater;

// Verifica novas versões a cada 2h enquanto o app estiver aberto.
const CHECK_INTERVAL_MS = 2 * 60 * 60 * 1000;

export function setupAutoUpdater() {
  if (!app.isPackaged) {
    console.log("[autoUpdater] Pulando em modo de desenvolvimento.");
    return;
  }

  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  // Logs do updater vão pra console; aparecem no log do Windows quando
  // o app é executado a partir de um terminal.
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

  autoUpdater.on("error", (err) => {
    console.error("[autoUpdater] erro:", err?.message ?? err);
  });

  const check = () => {
    autoUpdater.checkForUpdates().catch((err) => {
      console.error("[autoUpdater] checkForUpdates error", err);
    });
  };

  check();
  setInterval(check, CHECK_INTERVAL_MS);
}
