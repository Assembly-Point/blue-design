# Photo album: multi-select, filters, badges (impl-96)

## Asked
Phototech-style card grid for the Bleuet album /design/app/photos/: select, filters, badges, result bar.

## Plan
- [x] CardGrid already had selectable, badges, status, result bar. The album did not use it.
- [x] CardGrid: Escape clears selection, clear button in the selection bar, FacetBar filters (were missing).
- [x] Album on CardGrid: selectable, thumbnails, #n badge, type facet, Enter or double click opens Lightbox.
- [x] Column `facet: false` so the title column gets no picker.
- [x] Tests: CardGrid selection (ctrl, shift, Escape, clear button), facet opt-out.
- [ ] Proof PNGs at 1280 and 390, light and dark.

## Decisions
- A single click on an album photo now selects. Opening is Enter or double click (was a single click). Lightbox kept.

## Files touched
- packages/data/src/CardGrid.tsx, CardGrid.test.tsx, catalog.ts, table-model.ts, table-filters.ts, table-filters.test.ts
- apps/site/src/demo/LightboxDemo.tsx, playMedia.i18n.ts
- CHANGELOG.md

## Retro
- Duration: about 30 min.
- Verified how: vitest on CardGrid and table-filters.
- Wasted time on: getAllByRole('option') matched the sort select options, not the cards.
- Faster next time: check on main whether the component already exists before building.
- Perfect? no.
- Follow-up: none.
