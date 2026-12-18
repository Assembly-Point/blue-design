# Review: oversized files and thin tests

## Asked

Monitor review. AGENTS.md says split before about 400 lines.

## Evidence

Over or near limit: `commands/Palette.tsx` 551, `commands/ContextMenu.tsx` 450, `commands/HistoryUI.tsx` 404, `systems/automations/AutomationsUI.tsx` 368, `data/table-parts.tsx` 315, `apps/builder/Canvas.tsx` 312. `commands/demos.tsx` and `feedback/Demos.tsx` ship demo code inside library packages. Tests: 25 files for about 15k lines; `ui`, `shell`, `tokens`, `meta`, `core`, `i18n` have one test file each; no component tests (render, keyboard, a11y); `e2e/` has one smoke spec.

## Plan

- [x] (080e921 Palette/ContextMenu/HistoryUI, 697cf92 Bell, 869a08a AssistantUI, f0dc4cd NodeEditor, 601fda7 engine, 5c32565 Mixer, 0791f0d particle presets; no source file over 400 lines at 009d14d) Split the files above into logic hooks + presentational parts (Palette: input, list, item, hooks)
- [x] (fd22e1c: componentDemos moved to src/demos/ in charts, commands, data, feedback, shell, three; only variants.ts imports them; specs got sideEffects) Move `demos.tsx`/`Demos.tsx` and `variants.ts` showcase data into `apps/demo` or `@blue-design/variants` so library bundles stay lean
- [x] (6aff6aa: Palette, ContextMenu, Dialog, ToastHost, DataTable sort, SplitPane, NotificationBell; jsdom project in vitest.config.ts) Add component tests (Testing Library + jsdom or Vitest browser mode): Palette keyboard nav, ContextMenu focus trap, Dialog escape, Toast stack, Table sort/edit
- [x] (b735e6d: e2e/a11y.spec.ts, 120 cases, all green; leftovers in handoffs/OPEN.md) Add axe checks to Playwright for every demo route, light and dark, 375px and 1280px
- [x] (83402a1: npm run coverage, floors per package, CI runs it) Add a coverage floor per package in `vitest.config.ts` and fail CI below it
## Done when

No file over 400 lines; coverage floor enforced; e2e covers each route.
