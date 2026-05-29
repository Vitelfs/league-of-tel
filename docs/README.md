# Documentação — frontend_electron

Guia para desenvolver o jogo **offline e single-player** com Electron + React.

## Índice

| Documento | Conteúdo |
|-----------|----------|
| [electron-arquitetura.md](./electron-arquitetura.md) | Processos, IPC, preload, o que já foi feito e quando usar React |
| [electron-nova-feature.md](./electron-nova-feature.md) | Checklist para adicionar qualquer feature Electron no futuro |
| [jogo-save-roadmap.md](./jogo-save-roadmap.md) | Passo a passo da Fase 3 em diante (Zustand, menu, autosave) |

## Estado atual do projeto

### Electron (concluído até Fase 2)

- Janela sem moldura + controles (`windowAPI`)
- Save em JSON via `electron-store` (`gameApi`)
- IPC registrado em `main.ts`

### React (pendente)

- Integrar menu (Iniciar / Continuar / Sair) com `gameApi`
- Store Zustand do jogo
- Rota `/game` e autosave

## Comandos úteis

```bash
cd frontend_electron
npm run dev      # desenvolvimento
npm run build    # build produção + electron-builder
```

## Onde fica o save no disco (Windows)

```
%APPDATA%\frontend_electron\game-save.json
```

No DevTools: `await window.gameApi.get_path()`
