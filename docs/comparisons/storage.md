# Storage vs Blue Design (scout-8, 2026-12-17)

Scope limit: the Storage inventory is behind Google sign-in. Read-only, we could only reach the logged-out screen (`/storage/`, 401 on data calls). Inventory rows, labels, print and scan were compared from source, not by use. Re-scout with an authorised test account to confirm the interaction rows.

Screenshots: `tmp/parity/2026-12-17-scout-storage-vs-blue-design/` (ref-home.png, ref-phone.png, ref-dark.png, blue-design-home.png, blue-design-demo-table.png, blue-design-demo-phone.png).

## Capability table

| capability | reference (storage) | Blue Design | gap |
| --- | --- | --- | --- |
| Sign-in screen | Logo, Google sign-in, FR/EN toggle. Logo animation overlaps the wordmark in the capture (ref-home.png) | Not compared | med: check the overlap at 390 px |
| Inventory table, sort | Boxes table, grouped by category, checked, created, distance, place, none (`features/inventory/boxFilters.ts`, `groupKeyOf`, `orderGroupKeys`) | `DataTable` sort, `aria-sort` cycle, sticky header (`packages/data/src/DataTable.tsx`) | low: Blue Design already has sort and a11y |
| Grouping | Six group-by modes, group order follows the app language | `table-model.ts` `groupBy` plus `GroupToggle`, one key only | med: no group-by picker; the storage modes (distance, checked age) are custom |
| Virtualised body | Not verified | `useVirtual` / `virtualWindow` (36 px rows) | none |
| Column resize, inline edit, column menu | Not verified | Present in `DataTable` | none |
| Views and tabs | Summary, all, boxes, locations, items, history, people, deleted (`ViewTabs.tsx`, URL-backed) | No equivalent shown in the demo | high: a page-level view switcher with URL state is missing from the demo |
| Deleted and held items | Dedicated Deleted and DeleteHeld views (undo-friendly) | Not checked | med |
| Filters | `boxFilters.ts`, `itemFilters.ts` with tests | Table toolbar filters exist in `TableToolbar` | low |
| Labels and print | LabelSnapshot, PrintPage, print agent | Not in demo | high if labels are printed daily |
| Scan and camera | ScanPage, GuidePage, PolycamImport, CameraLayer | Not in demo | high for field use, needs own scout |
| Ask / assistant dock | AskDock, BoxAssistant, InstantCapture | Assistant system exists in `packages/systems/src/assistant` | med: parity of the dock is unverified |
| Spatial views | Where3D, PanoramaPage, SpaceMapPanel | 3D via `packages/three` | med |
| Mobile and dark | Login only seen at 390 px and dark | Blue Design demo phone and dark captured, layout not analysed | unknown |

## Notes
- Blue Design demo clicking "Table" did not reveal a DataTable section; the demo screen shows icons and shortcut keys. The `DataTable` demo lives in the test bed (`apps/site/src/demos/ShadcnData.tsx` and `OthersMore.tsx`). Scout the table demo next.
- Reference file paths: `storage/apps/web/src/features/inventory/` (ViewTabs.tsx, boxFilters.ts, boxGroups.ts, history.ts, SummaryFeed.tsx, SpaceMapPanel.tsx), `storage/apps/web/src/features/print/PrintPage.tsx`, `storage/apps/web/src/features/scan/`.
- Blue Design file paths: `packages/data/src/DataTable.tsx`, `packages/data/src/table-model.ts`, `packages/data/src/CardGrid.tsx`, `packages/charts/src/DataTable.tsx`.

## Implement candidates
Tasks filed in the next step (see taskq list).
