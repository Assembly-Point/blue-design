# Hexalt vs Blue Design (scout 2026-12-17-scout-hexalt-vs-blue-design)

Reference: `C:\Users\demersa\Documents\GitHub\Hexalt-1` (Next.js, port 3000, up during scout). The /rules manual is the strongest reusable piece: a paged rules booklet, not a game UI (the /play 3D table is WebGL and timed out in headless shots, so it is not compared).

Screenshots: `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-17-scout-hexalt-vs-blue-design\` (ref-home.png, ref-home-m.png, ref-home-dark.png, blue-design-home.png, blue-design-home-m.png). ref-play.png missing: /play timed out.

Reference shows a 404 on a resource on every page load (harmless, but noted). The Blue Design mobile shot hit `ERR_INSUFFICIENT_RESOURCES` and "Failed to fetch" on load: Blue Design live site is not stable under headless mobile load.

## Capability table

| capability | reference (Hexalt /rules) | Blue Design | gap |
| --- | --- | --- | --- |
| Paged booklet viewer (first, prev, next, last, page n of N) | Yes: toolbar with `«  ‹  Page 1  ›  »` | No paged reader component in `packages/ui` or `packages/data` | high |
| Loading state with progress and time estimate | "Preparing the diagrams 0/29, estimating time left, you can read the pages while it runs" | `Progress.tsx` exists, no ETA text, no "read while loading" pattern | med |
| Bilingual switch (EN / FR segmented) in viewer | Yes, `RulesV2LocaleToggle` | `LanguageSwitcher.tsx` exists in ui | low |
| Rule index and search | `RulesV2RuleIndex`, `rules-v2-search.tsx` | `SearchBox` in commands and data; no index/TOC component | med |
| Diagram lightbox | `rules-diagram-lightbox.css`, `RulesDiagrams.tsx` | No lightbox component | med |
| Phone layout with pinch zoom (min 0.25, max 5) | `RulesV2MobileFeed.tsx`, viewport settings in `rules/page.tsx` | Layout is responsive; no paged phone feed | med |
| Print mode | `RulesV2PrintClient.tsx`, print CSS, `RulesPrintTool.tsx` | None found | low (not needed for Blue Design day one) |
| Link previews (og / twitter, per-page metadata) | `metadata` in `rules/page.tsx` | `packages/meta` `<Meta>` helper exists | parity (Blue Design has it) |
| Light and dark | Dark main view; `prefers-color-scheme` light variant | Blue Design full light/dark, skins | parity |
| Desktop visual polish | Dense, themed, print-grade cover art | Clean cards, Lexend, theme follow | Blue Design calm, reference richer: low |

## Reference files to port from

- `src/app/rules/page.tsx` (viewport, metadata, CSS imports)
- `src/components/print/RulesV2Client.tsx` (267 lines, main viewer, keyboard and state)
- `src/components/print/RulesV2Toolbar.tsx` (page nav and locale)
- `src/components/print/RulesV2RuleIndex.tsx`, `rules-v2-search.tsx` (index and search)
- `src/components/print/RulesDiagrams.tsx`, `rules-diagram-lightbox.css`
- `src/components/print/RulesV2MobileFeed.tsx` (phone layout)
- `src/components/print/RulesDiagramCaptureProgress.test.tsx` (progress wording and counts)

## Blue Design files on the other side

- `packages/ui/src/Progress.tsx`, `packages/ui/src/Dialog.tsx`, `packages/ui/src/Tabs.tsx`, `packages/ui/src/SplitPane.tsx`
- `packages/commands/src/SearchBox.tsx`
- `packages/data/src/table-parts.tsx` (SearchBox copy, duplicated: one source of truth needed)
- `packages/meta/src/*` (link previews)
- `apps/site/src/` (wiki and demo): no paged-viewer demo

## Verdict

Biggest gap: no paged document or booklet viewer in Blue Design (high). Rules manual, Blue List-style help and any printable doc will need it. Second: a shared SearchBox exists twice (commands and data); unify before adding a third. Third: diagram lightbox and a progress-with-ETA pattern.

## Suggested implement tasks (filed separately)

1. Paged viewer core: model (page index, clamp, keyboard arrows and Home/End) with tests, then `packages/ui` component.
2. Viewer toolbar: first, prev, next, last, "Page n of N", EN/FR switch, icons on every button, URL `?page=`.
3. Diagram lightbox with pinch zoom and Escape to close.
4. Progress with ETA and "read while loading" wording on `Progress`.
5. Unify the two SearchBox copies into one source.
