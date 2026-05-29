import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "../constants/ipc-channels";


contextBridge.exposeInMainWorld("windowAPI", {
  minimize: () => {
    ipcRenderer.send(IPC_CHANNELS.WINDOW.MINIMIZE);
  },

  maximize: () => {
    ipcRenderer.send(IPC_CHANNELS.WINDOW.MAXIMIZE);
  },

  close: () => {
    ipcRenderer.send(IPC_CHANNELS.WINDOW.CLOSE);
  },

  isMaximized: () => {
    return ipcRenderer.invoke(
      IPC_CHANNELS.WINDOW.IS_MAXIMIZED,
    ) as Promise<boolean>;
  },

  onMaximizedChanged: (callback: (maximized: boolean) => void) => {
    const listener = (_: unknown, maximized: boolean) => {
      callback(maximized);
    };

    ipcRenderer.on(IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED, listener);

    return () => {
      ipcRenderer.removeListener(
        IPC_CHANNELS.WINDOW.MAXIMIZED_CHANGED,
        listener,
      );
    };
  },
});
