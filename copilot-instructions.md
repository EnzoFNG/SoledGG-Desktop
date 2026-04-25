# Copilot Instructions — SoledGG Desktop

## Stack
- Electron 33+
- Vite 6
- React 18 + TypeScript estrito
- Tailwind CSS
- React Router (`HashRouter`, ideal para Electron file://)

## Convenções
- Texto visível ao usuário em **pt-BR**.
- Código em **inglês** (variáveis, componentes, funções).
- Componentes em **PascalCase**.
- Hooks em `use*`.
- Rotas registradas em `src/renderer/main.tsx`.
- Use `@/...` (alias para `src/renderer`).
- IPC apenas via `electron/preload.ts` (`contextIsolation: true`, `nodeIntegration: false`). Nunca exponha `ipcRenderer` cru.
- Comunicação com a API via `src/renderer/lib/api.ts`.

## Estrutura
```
electron/             # main.ts + preload.ts
src/renderer/
├─ pages/             # telas (PascalCase)
├─ lib/               # api.ts, utils
└─ main.tsx           # bootstrap React
```

## Segurança
- Nunca habilitar `nodeIntegration` no renderer.
- Sempre validar canais IPC no main process.
- Abrir links externos via `shell.openExternal`.
