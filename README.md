# SoledGG Desktop

Aplicação desktop do SoledGG construída com **Electron + Vite + React 18 + TypeScript**.

## Pré-requisitos

- Node.js 20+
- npm

## Instalação

```bash
npm install
```

## Desenvolvimento

```bash
npm run dev
```

Vite serve o renderer em `http://localhost:5173` e o `vite-plugin-electron` inicia automaticamente o processo principal do Electron com HMR.

## Build

```bash
npm run build
```

Gera os artefatos em `release/<versão>/` via `electron-builder` (Windows: NSIS, macOS: DMG, Linux: AppImage).

## Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste:

| Variável        | Descrição                                |
| --------------- | ---------------------------------------- |
| `VITE_API_URL`  | URL base da API SoledGG (`SoledGG.Api`). |

## Estrutura

```
electron/             # processo main + preload
src/renderer/         # app React (UI)
├─ pages/             # rotas via react-router HashRouter
└─ lib/               # cliente HTTP
```
