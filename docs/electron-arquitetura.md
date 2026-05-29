# Arquitetura Electron + React

## Dois processos

| Processo | Pasta | Responsabilidade |
|----------|-------|------------------|
| **Main** | `electron/` | Janela, disco, SO, `electron-store` |
| **Renderer** | `src/` | UI React, rotas, Zustand (estado do jogo na tela) |

O React **não** acessa `fs`, `BrowserWindow` nem `electron-store` diretamente. A comunicação passa por **preload + IPC**.

---

## Mapa de arquivos (estado atual)

```
electron/
  constants/ipc-channels.ts   # nomes dos canais IPC
  types/game-save.ts          # formato do JSON de save
  env.ts                      # APP_ROOT, VITE_DEV_SERVER_URL
  main/
    main.ts                   # boot: register IPC + createWindow
    window.ipc.ts             # minimize, maximize, close, isMaximized
    save.ipc.ts               # load, write, exists, delete, get-path
  services/
    save.service.ts           # electron-store → game-save.json
  preload/index.ts            # windowAPI + gameApi
  windows/main.window.ts      # BrowserWindow, eventos maximize, load URL
  electron-env.d.ts           # tipos de window.windowAPI / window.gameApi

src/
  components/layout/          # header, window actions, drag da janela
  features/menu/              # menu principal
  hooks/use-window-maximized.ts
```

---

## Fluxo geral

```
React (UI)
    ↓ window.gameApi / window.windowAPI
Preload (ponte segura)
    ↓ ipcRenderer.send / invoke
Main (ipcMain.on / handle)
    ↓ services / BrowserWindow
Disco / Sistema operacional
```

---

## O que é IPC?

**IPC** (Inter-Process Communication) = mensagens entre main e renderer.

Cada mensagem usa um **canal** (string), definido em `ipc-channels.ts`:

```ts
SAVE: {
  LOAD: "save:load",
  WRITE: "save:write",
  // ...
}
```

### Padrão 1: `send` + `on` (sem resposta)

Usado para **ações** que não precisam retornar valor.

| Lado | API |
|------|-----|
| Preload | `ipcRenderer.send("window:minimize")` |
| Main | `ipcMain.on("window:minimize", () => win.minimize())` |

Exemplo no projeto: minimizar, maximizar, fechar janela.

### Padrão 2: `invoke` + `handle` (com resposta)

Usado quando o React precisa de **dados de volta** (Promise).

| Lado | API |
|------|-----|
| Preload | `ipcRenderer.invoke("save:load")` |
| Main | `ipcMain.handle("save:load", () => saveService.load())` |

Exemplo no projeto: `load`, `exists`, `get_path`.

### Padrão 3: Main → Renderer (push)

O main avisa o React quando algo muda.

| Lado | API |
|------|-----|
| Main | `win.webContents.send("window:maximized-changed", isMaximized)` |
| Preload | `ipcRenderer.on("window:maximized-changed", listener)` |

Exemplo: ícone maximizar/restaurar no header.

---

## Preload e `contextBridge`

Com `contextIsolation: true`, o React não vê o Electron nativo.

O preload expõe APIs controladas:

```ts
contextBridge.exposeInMainWorld("windowAPI", { ... });
contextBridge.exposeInMainWorld("gameApi", { ... });
```

No React:

```ts
window.windowAPI?.minimize();
await window.gameApi?.load();
```

**Nunca** importe `electron` em arquivos de `src/`.

---

## Save: caminho completo

```
await window.gameApi.save(data)
  → IPC "save:write"
  → save.ipc.ts valida (version, coins >= 0)
  → saveService.save()
  → electron-store grava game-save.json em userData
```

Leitura:

```
await window.gameApi.load()
  → IPC "save:load"
  → saveService.load()
  → GameSave | null
```

---

## Quando usar o quê no React

| Necessidade | Ferramenta |
|-------------|------------|
| Moedas, cliques, upgrades na tela | **Zustand** (memória) |
| Salvar / carregar progresso | **gameApi** (disco via main) |
| Minimizar, fechar, maximizar | **windowAPI** |
| Rotas, CSS, animações, imagens | **React** puro (sem IPC) |

### Regra prática

- **Zustand** = enquanto o jogo está aberto (rápido, re-render).
- **gameApi** = persistir ou ler do disco.
- **windowAPI** = controle da janela.

Na Fase 3 você **combina** os dois: Zustand para jogar, `gameApi` para gravar/carregar.

---

## Janela sem moldura (drag)

Com `frame: false`, arrastar usa CSS:

```tsx
<div className="[-webkit-app-region:drag]">...</div>
<button className="[-webkit-app-region:no-drag]">...</button>
```

Botões e inputs precisam de `no-drag` para receber cliques.

---

## Imports no Electron

Use **caminhos relativos** dentro de `electron/`:

```ts
import { saveService } from "../services/save.service";
import type { GameSave } from "../types/game-save";
```

Evite `import from "electron/services/..."` — o bundler não resolve e quebra o build.

---

## Avisos comuns em dev

| Mensagem | Causa | Ação |
|----------|-------|------|
| CSP / `unsafe-eval` | Vite HMR em dev | Ignorar em dev; CSP rígida só em produção |
| `Autofill.enable` failed | DevTools do Chromium | Ignorar |
| Dimensões 920×1080 | DevTools modo responsivo | Fechar DevTools ou desativar device toolbar |

---

## Referências

- [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security)
- [ipcMain](https://www.electronjs.org/docs/latest/api/ipc-main)
- [contextBridge](https://www.electronjs.org/docs/latest/api/context-bridge)
- [electron-store](https://github.com/sindresorhus/electron-store)
