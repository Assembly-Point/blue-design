<!-- lang -->[Français](README.md) · **English**

<p align="center">
  <img src="apps/site/public/brand/blue-design-mark.svg" width="88" alt="Blue Design logo">
</p>

<h1 align="center">Blue Design</h1>

<p align="center"><b>One design system for every Assembly Point app.</b><br>
Components, tokens, a wiki and a drag-and-drop visual editor. The site builds itself from its own parts.</p>

<p align="center">
  <a href="https://github.com/Assembly-Point/blue-design/actions/workflows/ci.yml"><img src="https://github.com/Assembly-Point/blue-design/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Assembly-Point/blue-design/actions/workflows/deploy.yml"><img src="https://github.com/Assembly-Point/blue-design/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Cloudflare-Workers-f38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
</p>

<p align="center">
  <a href="https://alderoberge.com/design/"><b>Open the site</b></a> ·
  <a href="https://alderoberge.com/design/components/">Components</a> ·
  <a href="https://alderoberge.com/design/demo/">Demo</a> ·
  <a href="https://alderoberge.com/design/builder/">Visual editor</a> ·
  <a href="https://alderoberge.com/design/api/docs">API</a> ·
  <a href="https://alderoberge.com/design/roadmap/">Roadmap</a> ·
  <a href="CHANGELOG.md">What's new</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/home-dark.png">
    <img src="docs/images/readme/home-light.png" width="860" alt="The Blue Design home page: navigation on the left, Ctrl+K search and the system's sections">
  </picture>
</p>

## At a glance

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/components-dark.png">
        <img src="docs/images/readme/components-light.png" alt="The Components page: every component with its variants and states">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/demo-dark.png">
        <img src="docs/images/readme/demo-light.png" alt="The demo: a real app built from the components">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>Components</b>: every variant and every state, for real.</sub></td>
    <td align="center"><sub><b>Demo</b>: a complete app, and the test bed.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/readme/builder.png" alt="The visual editor: parts dragged onto a canvas, with skins along the top"></td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/roadmap-dark.png">
        <img src="docs/images/readme/roadmap-light.png" alt="The roadmap: everything the system must ship, with votes">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>Visual editor</b>: drag, drop, export to JSON.</sub></td>
    <td align="center"><sub><b>Roadmap</b>: everything left to build, open to votes.</sub></td>
  </tr>
</table>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/home-phone-dark.png">
    <img src="docs/images/readme/home-phone-light.png" width="200" alt="The home page on a phone">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/components-phone-dark.png">
    <img src="docs/images/readme/components-phone-light.png" width="200" alt="The components on a phone">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/demo-phone-dark.png">
    <img src="docs/images/readme/demo-phone-light.png" width="200" alt="The demo on a phone">
  </picture>
  <br><sub>Phone first. The images follow your GitHub theme, light or dark.</sub>
</p>

## What every component guarantees

- **Every state**: empty, loading, error, success and disabled, designed and shown.
- **Light, dark and skins**: `--ap-*` tokens, full skins and a yellow filter.
- **French and English**: Québec French first, typography included.
- **Perfect mobile**: every panel resizes by touch and stacks on phones.
- **Icons on every button**, a **right-click menu**, and **popups** instead of page changes.
- **Offline first**: client-side prediction, a sync queue and server reconciliation.
- **Economy mode**: an underpowered device gets lighter animations and 3D, always reversible.
- **Link previews**: every shared page shows a rich card (`og:` and `twitter:`).
- **Everything in the URL**: page, tab, filter and open item, all shareable by link.

The design lens, in the menu, names each component right on the page. The full list lives in [`site/roadmap.json`](site/roadmap.json).

## Get started

You need Node.js 22 or newer.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; npm install; npm run dev
```

The site opens at http://localhost:5174/design/ (demo at `/design/demo`) and the API at http://localhost:8787/design/api/docs.

To see the production build:

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Other apps can already read the catalogue without code: [`components.json`](https://alderoberge.com/design/components.json), generated from the specs.

## Commands

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm run dev`            | Site and Worker together, with hot reload                             |
| `npm run build`          | Builds the whole site into `dist/`                                    |
| `npm run check`          | Lint, types, tests, layers and size budgets: what the deploy requires |
| `npm test`               | Unit tests (Vitest)                                                   |
| `npm run test:e2e`       | End-to-end tests (Playwright)                                         |
| `npm run build:packages` | Builds every package to ESM with its types                            |

## Packages

A package imports only from layers **below** its own; `scripts/check-layers.mjs` enforces it in CI. Details in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

| Layer       | Packages                                                                   | Role                                                                 |
| ----------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Foundations | [`core`](packages/core/README.en.md), [`i18n`](packages/i18n/README.en.md) | Zod schemas, offline sync, storage, translation                      |
| Tokens      | `tokens`, `variants`                                                       | Colours, spacing, skins and the variant registry                     |
| Primitives  | `ui`, `system-client`, `meta`                                              | Buttons, dialogs, theme, fuzzy search, typed API client, share cards |
| Features    | `commands`, `audio`, `systems`                                             | Command palette and right-click, sound, shared systems               |
| Views       | `feedback`, [`data`](packages/data/README.en.md)                           | Notifications, inbox, tables, kanban, calendar, gantt                |
| Adaptation  | [`adaptive`](packages/adaptive/README.md)                                  | Economy mode and quality tiers                                       |
| Composition | `charts`, `three`, [`shell`](packages/shell/README.en.md)                  | Charts, 3D (React Three Fiber), the shell of every app               |

## Layout

```text
apps/site      the wiki and site, at /design
apps/demo      the full demo and test bed, at /design/demo
apps/builder   the drag-and-drop visual editor
packages/*     the @blue-design/* packages above
worker/        the Hono API on Cloudflare Workers, at /design/api
site/          roadmap.json and static files
docs/          architecture, packages, publishing, studies
handoffs/      one file per task, for humans and agents
```

## Stack

React, Vite and Tailwind CSS in TypeScript · Hono on Cloudflare Workers (Zod, OpenAPI with Scalar) · D1 and Drizzle, KV, R2 · TanStack Query and Zustand · TanStack Router · Three.js through React Three Fiber · Vitest and Playwright · Biome · Lexend, self-hosted · icons from `vvd-icons`.

## Contributing

Many agents and people work here at once. Every change goes through its own branch and a pull request; merging into `main` deploys to `alderoberge.com/design`. Read [AGENTS.md](AGENTS.md) before your first edit, and add a line to [CHANGELOG.md](CHANGELOG.md) for any visible change.

The sample data is fictional: a blueberry farm. Fields, pies and buyers come from `apps/site/src/farm/domain.ts` and are never loaded from a server.

<p align="center"><sub>Rule number one of the handbook: use your own product.</sub></p>
