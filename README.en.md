# Bleuet

The tool for growing blueberries, from row to pie, built with the design system it presents.
Live, updated on every merge: https://alderoberge.com/design

Bleuet is the platform of Ferme Bleuet (Saint-Félicien, Lac-Saint-Jean). It tracks fields, picking, tasks, pie batches and buyers. The site is also the showcase of **Blue Design**, the design system behind every Assembly Point app: every component is shown, and every one does real work in the tool. The design lens, in the menu, names each component right on the page.

**Layers:** Elements (circle, square, triangle, text, icon), Components.
**Stack:** React + Vite + Tailwind in TypeScript, with Hono on Cloudflare Workers. Icons from `vvd-icons`.
**Coverage:** [`site/roadmap.json`](site/roadmap.json) lists everything the system must ship.
**Data:** the farm is fictional. Fields, pies and buyers come from `apps/site/src/farm/domain.ts` and are never loaded from a server.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Deploy: every change lands through a pull request; merging into `main` triggers the deploy (Cloudflare Worker route `alderoberge.com/design*`).

Rule number one of the handbook: use your own product. Biscuit, our golden retriever and head of QA, tastes one berry from every batch before it ships.
