# SoledGG Desktop

Aplicação desktop do SoledGG construída com **Electron + Vite + React 18 + TypeScript**.

## Pré-requisitos

- Node.js 20+
- npm
- API do SoledGG rodando (ver [SoledGG-Backend](../SoledGG-Backend))

## Instalação

```bash
npm install
```

## Como executar

### Opção 1 — via Aspire (recomendado em dev)

No repositório [SoledGG-Backend](../SoledGG-Backend), rode o AppHost com o perfil **`api+desktop`** ou **`dev`**:

```powershell
cd ../SoledGG-Backend/src/SoledGG.AppHost
dotnet run --launch-profile "api+desktop"
```

O Aspire sobe Postgres, Redis, a API e executa `npm run dev` deste projeto automaticamente, injetando `VITE_API_URL` apontando para a API. O Vite serve o renderer em <http://localhost:5173> e o `vite-plugin-electron` abre a janela Electron com HMR.

### Opção 2 — standalone

Garanta que a API já esteja rodando (ex.: <http://localhost:5080>) e então:

```bash
cp .env.example .env       # ajuste VITE_API_URL se necessário
npm run dev
```

## Build

```bash
npm run build
```

Gera os artefatos em `release/<versão>/` via `electron-builder` (Windows: NSIS, macOS: DMG, Linux: AppImage).

Para gerar apenas o renderer + processo main (sem empacotar instalador):

```bash
npm run build:renderer
```

## Variáveis de ambiente

| Variável        | Descrição                                |
| --------------- | ---------------------------------------- |
| `VITE_API_URL`  | URL base da API SoledGG (`SoledGG.Api`). |
| `PORT`          | Porta do dev server (default 5173).      |

## Scripts

- `npm run dev` — modo desenvolvimento (Vite + Electron).
- `npm run build` — build de produção + empacotamento.
- `npm run build:renderer` — apenas Vite build.
- `npm run preview` — servir build do renderer.
- `npm run typecheck` — verificação de tipos.
- `npm run lint` — lint.

## Estrutura

```
electron/             # processo main + preload
src/renderer/         # app React (UI)
├─ pages/             # rotas via react-router HashRouter
└─ lib/               # cliente HTTP, hooks (useAsync)
```

