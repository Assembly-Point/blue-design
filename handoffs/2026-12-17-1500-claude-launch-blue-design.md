# Launch Blue Design

## Asked

Build the Assembly Point Design System: a wiki (Philosophy, Elements, Components, Systems), a reusable TypeScript UI framework extracted from Alex's apps, a drag-and-drop builder exporting HTML, several variants per component with a veto page, Linear/GitHub/Gmail-style demos. Deploy first to alderoberge.com/design. Later additions: /roadmap with votes, /status of third-party services, guiding 404, security page, first-class Google sign in.

## Plan

- [x] New repo, README, AGENTS.md
- [x] Static site live at alderoberge.com/design (wrangler route)
- [x] roadmap.json coverage list (all requirements)
- [ ] Monorepo scaffold (packages/ui, apps/site, apps/demo, worker)
- [ ] Offline-first, optimistic updates with reconciliation, async ops, notifications, fuzzy search
- [ ] Demo app at /design/demo with all features
- [ ] Study each app repo, extract component variants
- [ ] Builder, vetos page, demo apps
- [ ] Roadmap votes, live third-party status, security page, Google sign in

## Decisions

- Stack set by Alex: React + Vite + Tailwind, Hono on Workers, Zod, TanStack Query/Router, Zustand, D1/Drizzle, R3F, Vitest, Playwright, Biome, OpenAPI Scalar, OpenTelemetry. Replaces the earlier Web Components idea.
- Deploy: Cloudflare Worker with static assets, route `alderoberge.com/design*`, same account as assemblypoint.ca.
- Ninajirachi quote left as a visible placeholder: needs exact words from Alex.

## Changelog line

See CHANGELOG.md.
