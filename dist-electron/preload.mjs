"use strict";
const electron = require("electron");
const IPC_CHANNELS = {
  WINDOW: {
    MINIMIZE: "window:minimize",
    MAXIMIZE: "window:maximize",
    CLOSE: "window:close",
    IS_MAXIMIZED: "window:is-maximized",
    MAXIMIZED_CHANGED: "window:maximized-changed"
  }
};
electron.contextBridge.exposeInMainWorld("windowAPI", {
  minimize: () => {
    electron.ipcRenderer.send(IPC_CHANNELS.WINDOW.MINIMIZE);
  },
  maximize: () => {
    electron.ipcRenderer.send(IPC_CHANNELS.WINDOW.MAXIMIZE);
  },
  close: () => {
    electron.ipcRenderer.send(IPC_CHANNELS.WINDOW.CLOSE);
  },
  isMaximized: () => {
    return electron.ipcRenderer.invoke(
      IPC_CHANNELS.WINDOW.IS_MAXIMIZED
    );
  },
  onMaximizedChanged: (callback) => {
    const listener = (_, maximized) => {
      callback(maximized);
    };
    electron.ipcRenderer.on(IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED, listener);
    return () => {
      electron.ipcRenderer.removeListener(
        IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED,
        listener
      );
    };
  }
});
