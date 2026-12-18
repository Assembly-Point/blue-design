# Stable mode for local dev (freeze hot reload)

## Asked

Flag in the URL, toggle top right: mark the app semi stable and do not hot reload unless I click Refresh. Hot reload stays available; no broken builds or surprise refreshes.

## Plan

- [x] Vite plugin `stableMode()` in packages/ui/stable-mode.mjs (dev server only)
- [x] Add it to site, demo, vetos, builder vite configs
- [x] Verify on :5174: no reload on file change, Refresh and Live toggle reload

## Decisions

- `?stable=1` / `?stable=0` in the URL wins; otherwise last choice kept in localStorage (`blue-design-stable`), because the router drops query params on navigation.
- Implemented by wrapping the HMR WebSocket (subprotocol `vite-hmr`): update, full-reload, prune, error and the reconnect-reload are held while stable. Applies live, no reload needed to toggle.
- Pill is vanilla DOM in a shadow root injected by the plugin, so no app code or CSS is touched.
- Going Live with changes waiting reloads once; with a broken build waiting it does not (use Refresh).

## Files touched

- packages/ui/stable-mode.mjs, packages/ui/package.json (export), apps/{site,demo,vetos,builder}/vite.config.ts

## Changelog line

Dev servers have a Live / Stable toggle (top right, `?stable=1`): Stable freezes hot reload and hides broken builds until you click Refresh.
fr: Les serveurs de dev ont un bouton Direct / Stable (en haut à droite, `?stable=1`) : Stable fige le rechargement à chaud et masque les builds cassés jusqu'à ce que vous cliquiez sur Actualiser.

## Retro

Duration: 15 min; Verified how: browser pane on :5174, touched a file, page kept its state, Refresh and toggle reloaded; Wasted time on: nothing; Faster next time: n/a; Perfect? yes; Follow-up: pill label is English only (dev tool).
