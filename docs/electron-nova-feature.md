# Como adicionar uma nova feature Electron (usada no React)

Use este checklist sempre que precisar de algo que o **browser/React sozinho não faz**: disco, diálogos nativos, notificações, shell, etc.

---

## Fluxo de decisão

```
1. O React resolve sozinho? (estilo, rota, estado local)
   → Sim: só src/, sem IPC

2. Precisa de main / Node / Electron?
   → Sim: siga os passos abaixo
```

---

## Passo a passo (ordem fixa)

### 1. `constants/ipc-channels.ts`

Adicione um bloco com canais únicos:

```ts
DIALOG: {
  OPEN_SAVE_FOLDER: "dialog:open-save-folder",
},
```

### 2. `services/` (recomendado)

Lógica pesada fica no service, não no `.ipc.ts`.

```ts
// electron/services/folder.service.ts
import { shell } from "electron";
import { saveService } from "./save.service";

export function openSaveFolder() {
  const dir = path.dirname(saveService.getPath());
  return shell.openPath(dir);
}
```

### 3. `main/<dominio>.ipc.ts`

| Precisa retornar dado? | Main |
|------------------------|------|
| Não | `ipcMain.on` |
| Sim | `ipcMain.handle` |

```ts
export function registerDialogIpc() {
  ipcMain.handle(IPC_CHANNELS.DIALOG.OPEN_SAVE_FOLDER, () => {
    return openSaveFolder();
  });
}
```

### 4. `main/main.ts`

Registre **uma vez** no boot (fora de `createWindow`):

```ts
registerDialogIpc();
```

### 5. `preload/index.ts`

Exponha API pequena (não o `ipcRenderer` inteiro):

```ts
contextBridge.exposeInMainWorld("dialogApi", {
  openSaveFolder: () =>
    ipcRenderer.invoke(IPC_CHANNELS.DIALOG.OPEN_SAVE_FOLDER),
});
```

Prefira APIs separadas: `windowAPI`, `gameApi`, `dialogApi` — evite um objeto gigante.

### 6. `electron-env.d.ts`

```ts
interface Window {
  dialogApi?: {
    openSaveFolder: () => Promise<string>;
  };
}
```

Use `Promise<>` para tudo que vem de `invoke`.

### 7. React — hook fino

```ts
// src/features/.../hooks/use-save-folder.ts
export function useSaveFolder() {
  return {
    open: () => window.dialogApi?.openSaveFolder(),
  };
}
```

Zustand só se o estado precisar aparecer na UI (lista de toasts, etc.).

---

## `send` vs `invoke` — cola rápida

| Cenário | Preload | Main |
|---------|---------|------|
| Fechar janela | `send` | `on` |
| Carregar save | `invoke` | `handle` |
| Main avisa React | `on` + callback | `webContents.send` |

---

## Erros a evitar

| Evitar | Fazer |
|--------|--------|
| `import from "electron/..."` | `../services/...` |
| Registrar IPC dentro de `createWindow` | `registerX()` no boot |
| Expor `ipcRenderer` completo | API por domínio |
| Salvar no Zustand persist **e** gameApi | Zustand = RAM; gameApi = disco |
| `import electron` em `src/` | `window.*Api` |

---

## Exemplos: precisa de Electron?

| Feature | Onde implementar |
|---------|------------------|
| Moedas, upgrades, animação | React + Zustand |
| Save/load | `gameApi` (já existe) |
| Fullscreen | `window.ipc` + `windowAPI` |
| Abrir pasta do save | novo `dialog.ipc` + `shell.openPath` |
| Escolher arquivo mod | `dialog.showOpenDialog` no main |
| Auto-update do app | `electron-updater` no main |
