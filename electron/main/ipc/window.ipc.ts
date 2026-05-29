import { ipcMain } from "electron";

import { getMainWindow } from "../windows/main.window";

import { IPC_CHANNELS } from "../../constants/ipc-channels";

export function registerWindowIpc() {
  ipcMain.on(IPC_CHANNELS.WINDOW.MINIMIZE, () => {
    getMainWindow()?.minimize();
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
    getMainWindow()?.close();
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW.IS_MAXIMIZED, () => {
    return getMainWindow()?.isMaximized() ?? false;
  });
}
