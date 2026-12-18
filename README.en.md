# Blue Design

Blue Design is the design system behind every Assembly Point app: components, tokens, a wiki and a drag-and-drop visual editor. The site uses it to build itself.
Live, updated on every merge: https://alderoberge.com/design

Every component is shown in a real screen, with its variants, its states (empty, loading, error), light and dark themes, mobile layout and both languages. The design lens, in the menu, names each component right on the page.

**Layers:** Elements (circle, square, triangle, text, icon), Components.
**Stack:** React + Vite + Tailwind in TypeScript, with Hono on Cloudflare Workers. Icons from `vvd-icons`.
**Coverage:** [`site/roadmap.json`](site/roadmap.json) lists everything the system must ship.
**Data:** the sample data is fictional (a blueberry farm). Fields, pies and buyers come from `apps/site/src/farm/domain.ts` and are never loaded from a server.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Deploy: every change lands through a pull request; merging into `main` triggers the deploy (Cloudflare Worker route `alderoberge.com/design*`).

Rule number one of the handbook: use your own product.
