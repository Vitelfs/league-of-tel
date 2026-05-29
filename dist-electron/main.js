import { BrowserWindow, ipcMain, app, Menu } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname$2 = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.join(__dirname$2, "..");
path.join(APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(APP_ROOT, "dist");
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(APP_ROOT, "public") : RENDERER_DIST;
process.env.APP_ROOT = APP_ROOT;
process.env.VITE_PUBLIC = VITE_PUBLIC;
const IPC_CHANNELS = {
  WINDOW: {
    MINIMIZE: "window:minimize",
    MAXIMIZE: "window:maximize",
    CLOSE: "window:close",
    IS_MAXIMIZED: "window:is-maximized",
    MAXIMIZED_CHANGED: "window:maximized-changed"
  }
};
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
let mainWindow = null;
function sendMaximizedState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send(
    IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED,
    mainWindow.isMaximized()
  );
}
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 768,
    frame: false,
    autoHideMenuBar: true,
    icon: path.join(VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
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
function getMainWindow() {
  return mainWindow;
}
function registerWindowIpc() {
  ipcMain.on(IPC_CHANNELS.WINDOW.MINIMIZE, () => {
    var _a;
    (_a = getMainWindow()) == null ? void 0 : _a.minimize();
  });
  ipcMain.on(IPC_CHANNELS.WINDOW.MAXIMIZE, () => {
    const win = getMainWindow();
    if (!win) return;
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });
  ipcMain.on(IPC_CHANNELS.WINDOW.CLOSE, () => {
    var _a;
    (_a = getMainWindow()) == null ? void 0 : _a.close();
  });
  ipcMain.handle(IPC_CHANNELS.WINDOW.IS_MAXIMIZED, () => {
    var _a;
    return ((_a = getMainWindow()) == null ? void 0 : _a.isMaximized()) ?? false;
  });
}
registerWindowIpc();
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createMainWindow();
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
