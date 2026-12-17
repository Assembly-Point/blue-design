# Assembly Point Design System (APDS)

One reusable UI framework for every Assembly Point app: icons at the smallest scale, full rich UIs at the largest.
Live, updated on every push: https://alderoberge.com/design

**Layers:** Philosophy, Elements (circle, square, triangle, text, icon), Components, Systems.
**Stack:** native Web Components in TypeScript, so any app (vanilla JS, Canvas, anything) can use them. Icons from `vvd-icons`.
**Coverage:** [`site/roadmap.json`](site/roadmap.json) lists everything the system must ship.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Deploy: push to `main` (Cloudflare Worker route `alderoberge.com/design*`).
