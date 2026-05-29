import { app, BrowserWindow, Menu } from "electron";

import "../env";
import { createMainWindow } from "./windows/main.window";
import { registerWindowIpc } from "./ipc/window.ipc";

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
