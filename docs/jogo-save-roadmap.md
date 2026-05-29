# Roadmap: save do jogo (Fase 3 em diante)

Passo a passo para integrar o save Electron com React e o clicker.  
**Pré-requisito:** Fases 1 e 2 concluídas (`save.service`, `save.ipc`, `gameApi` no preload).

---

## Visão: duas camadas de estado

```
┌─────────────────────────────────────┐
│  Zustand (renderer)                 │
│  coins, clicks, upgrades — em RAM   │
└──────────────┬──────────────────────┘
               │ gameApi.save / load
               ▼
┌─────────────────────────────────────┐
│  electron-store (main)              │
│  game-save.json no userData         │
└─────────────────────────────────────┘
```

- **Jogando:** Zustand atualiza na hora.
- **Persistir:** `gameApi` grava no disco.
- **Não use** `zustand/middleware/persist` para o arquivo — duplicaria a lógica do Electron.

---

## Formato do save (já definido)

`electron/types/game-save.ts`:

```ts
export type GameSave = {
  version: 1;
  savedAt: string;
  coins: number;
  totalClicks: number;
  upgrades: Record<string, number>;
};
```

Ao adicionar campos novos, incremente `version` e crie `migrateSave()` no main (Fase 6).

---

## Fase 3 — Zustand + tipos no React

### 3.1 Instalar

```bash
npm install zustand
```

### 3.2 Criar store

Arquivo sugerido: `src/features/game/stores/game.store.ts`

Responsabilidades:

| Método / estado | Função |
|-----------------|--------|
| `coins`, `totalClicks`, `upgrades` | estado jogável |
| `click()` | incrementa cliques/moedas |
| `buyUpgrade(id)` | lógica de upgrade |
| `resetNewGame()` | estado inicial |
| `hydrateFromSave(save: GameSave)` | preenche store ao Continuar |
| `toSavePayload(): GameSave` | monta objeto para `gameApi.save` |

**Dica:** duplique o tipo `GameSave` em `src/features/game/types/save.ts` (mesma forma que `electron/types/game-save.ts`) ou crie um pacote `shared` no monorepo depois. Por ora, copiar a interface evita importar pasta `electron` no React.

### 3.3 Checklist Fase 3

```
[ ] npm install zustand
[ ] src/features/game/types/save.ts (espelho de GameSave)
[ ] src/features/game/stores/game.store.ts
[ ] Testar store no DevTools React (sem disco ainda)
```

---

## Fase 4 — Hook `useGameSave`

Arquivo: `src/features/game/hooks/use-game-save.ts`

```ts
// Responsabilidades:
// - loadGame(): gameApi.load() → hydrateFromSave
// - saveGame(): gameApi.save(store.toSavePayload())
// - hasSave(): gameApi.exists()
// - deleteSave(): gameApi.delete()
// - isLoading / error (opcional)
```

Sempre use `window.gameApi?` — fora do Electron (teste no browser) retorna undefined.

### Checklist Fase 4

```
[ ] use-game-save.ts implementado
[ ] Tratar gameApi undefined
[ ] Testar no DevTools:
      await window.gameApi.exists()
      await window.gameApi.save({ version:1, savedAt:..., coins:0, totalClicks:0, upgrades:{} })
      await window.gameApi.load()
```

---

## Fase 5 — Menu (Iniciar / Continuar / Sair)

Arquivos: `src/features/menu/page.tsx`, `start-menu.tsx`

### Ao montar o menu

```ts
const [canContinue, setCanContinue] = useState(false);

useEffect(() => {
  window.gameApi?.exists().then(setCanContinue);
}, []);
```

Passe `canContinue` para desabilitar botão **Continuar**.

### Iniciar

```
1. gameApi.delete()           // limpa slot (opcional)
2. resetNewGame()             // Zustand
3. gameApi.save(toSavePayload())  // save inicial
4. navigate("/game")
```

### Continuar

```
1. save = await loadGame()
2. se null → erro / toast
3. navigate("/game")
```

### Sair

```
1. await saveGame()           // último estado
2. window.windowAPI?.close()
```

### Rotas (`App.tsx`)

```tsx
<Route path="/" element={<MenuPage />} />
<Route path="/game" element={<GamePage />} />
```

### Checklist Fase 5

```
[ ] canContinue no StartMenu
[ ] onStart / onContinue / onExit implementados
[ ] Rota /game criada (página mínima com um clique)
[ ] Fluxo manual: Iniciar → jogar → Sair → Continuar
```

---

## Fase 6 — Autosave durante o jogo

Na página do jogo (`features/game/page.tsx` ou similar):

### Debounce ao mudar moedas

```ts
useEffect(() => {
  const t = setTimeout(() => saveGame(), 3000);
  return () => clearTimeout(t);
}, [coins, upgrades]); // dependências do progresso
```

### Intervalo fixo (backup)

```ts
useEffect(() => {
  const id = setInterval(() => saveGame(), 30_000);
  return () => clearInterval(id);
}, []);
```

### Checklist Fase 6

```
[ ] Autosave após mudança de estado (debounce)
[ ] Intervalo 30s (opcional)
[ ] Matar save ao desmontar se usar debounce pendente
[ ] Testar: jogar → fechar app → Continuar com progresso
```

---

## Fase 7 — Migração de versão (quando mudar o save)

No `save.service.ts` ou helper:

```ts
function migrateSave(raw: unknown): GameSave | null {
  // se version === 1 → ok
  // se version antiga → transformar e retornar v1
}
```

Chame em `load()` antes de devolver ao renderer.

---

## Fase 8 — Polimento

```
[ ] Loading no Continuar (spinner)
[ ] Save corrompido → mensagem + Novo jogo
[ ] Confirmar antes de apagar save (Novo jogo no menu de pausa)
[ ] Remover openDevTools em produção (main.window.ts)
[ ] Tipos gameApi com Promise<> em electron-env.d.ts
```

---

## Estrutura final sugerida em `src/`

```
src/features/
  menu/
    page.tsx
    components/start-menu.tsx
  game/
    page.tsx
    types/save.ts
    stores/game.store.ts
    hooks/use-game-save.ts
    components/        # clicker UI, upgrades, etc.
```

---

## Testes manuais (roteiro)

1. App sem save → Continuar desabilitado.
2. Iniciar → joga → Sair → reabre → Continuar com mesmo progresso.
3. Iniciar de novo → progresso zerado (se delete no Iniciar).
4. `%APPDATA%\frontend_electron\game-save.json` reflete `coins` após autosave.
5. DevTools: `await window.gameApi.load()` após jogar.

---

## API `gameApi` (referência)

| Método | IPC | Retorno |
|--------|-----|---------|
| `load()` | `save:load` | `Promise<GameSave \| null>` |
| `save(data)` | `save:write` | `Promise<void>` |
| `exists()` | `save:exists` | `Promise<boolean>` |
| `delete()` | `save:delete` | `Promise<void>` |
| `get_path()` | `save:get-path` | `Promise<string>` |

---

## Próximo depois do save

- Tela de jogo (clicker loop)
- Upgrades e balanceamento
- Menu de pausa com save + voltar ao menu
- (Opcional) múltiplos slots `slot2` no `SaveStoreSchema`

Consulte [electron-arquitetura.md](./electron-arquitetura.md) e [electron-nova-feature.md](./electron-nova-feature.md) para qualquer feature nativa nova.
