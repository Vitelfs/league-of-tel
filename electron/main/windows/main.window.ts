import { BrowserWindow } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { IPC_CHANNELS } from "../../constants/ipc-channels";
import { RENDERER_DIST, VITE_DEV_SERVER_URL, VITE_PUBLIC } from "../../env";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;

function sendMaximizedState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;

  mainWindow.webContents.send(
    IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED,
    mainWindow.isMaximized(),
  );
}

export function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 768,
    frame: false,
    autoHideMenuBar: true,
    icon: path.join(VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.on("maximize", sendMaximizedState);
  mainWindow.on("unmaximize", sendMaximizedState);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.webContents.on("did-finish-load", sendMaximizedState);

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, "index.html"));
  }

  return mainWindow;
}

export function getMainWindow() {
  return mainWindow;
}
