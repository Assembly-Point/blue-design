# QA 02: Phone landscape

Tester: QA agent (phone landscape class)
Site: https://alderoberge.com/design/ and /design/demo/
Viewport tested: 667x375 only (phone landscape, short height). The other sizes in the class (812x375, 915x412, 932x430) were not run.
Method: built-in browser pane, own tab, resize_window to 667x375, reset to desktop afterwards. Pages visited: wiki home, Philosophy, Elements, Components, Systems, URL structure, Roadmap, Status, 404 (nothing-here), Demo (Components, dialog, command palette, 3D), Offline list (add, delete).
Caveat: the pane scales the emulated viewport, so 0.5-scale screenshots were sometimes cropped or grey. Findings below rely on read_page, get_page_text and network/console reads where the screenshot was unclear.

## Bugs

1. [high, size S] /design/url-structure returns HTTP 404 ("Blue Design · 404"), yet the 404 page lists "URL structure" as a suggestion.
   Steps: navigate to https://alderoberge.com/design/url-structure (also with trailing slash).
   Expected: the URL structure page. Saw: the 404 page.

2. [medium, size S] Placeholder copy shipped on the public wiki.
   Page: /design/ and /design/philosophy/, under the hero.
   Saw: "A quote from Ninajirachi goes here (waiting for the exact words)."
   Expected: either the real quote or no block at all.

3. [medium, size M, not confirmed] Offline list shared data changes under the tester; delete outcome unclear.
   Steps: /design/demo/sync, add "QA landscape test item", press Enter (added, works). Click Delete on it.
   Saw: list showed "Nothing yet" although "QA 480p item" (another tester's) was also gone. After a reload only "QA 4K test item" remained. Network log showed DELETE /design/api/items/<id> → 204 but also "[FAILED: net::ERR_ABORTED]".
   Expected: deleting one item removes only that item; the list keeps the others. May be a race with other testers, needs a single-user check.

4. [low, size S] Console shows three "Failed to load resource ... 404" on the demo page load. The URL is not visible in the logs; not identified.

5. [low, size S] Theme differs between two demo pages with no toggle used. /design/demo/ rendered dark (button "Switch to light theme"), /design/demo/sync/ rendered light (button "Switch to dark theme"). Not verified against a clean profile.

6. [low, size S] 404 suggestions include "Vetos" with no visible meaning or label.

7. [low, size S] Status page: API (Worker), Database (D1), Cache (KV) show grey dots with no status word. A user cannot tell "unknown" from "down".

8. [low, size S, not confirmed] Offline list: no edit control found. Interactive elements are Mark as done and Delete only. A double-click on the item text did not start editing (it selected the heading; click coordinates in this pane were unreliable).

## Suggestions

- Top bar and menu button take about 50 px of the 375 px height. Consider a thinner bar in landscape, or let the hero title start higher.
- Hide the "Ctrl K" hint in the demo header on touch devices. A phone has no keyboard shortcut.
- The nav drawer covers about a fifth of the width and clips labels at the left edge in the screenshot. Confirm it is a pane crop and not a real overflow.
- Offline list: a clear "Edit" affordance (or tap-to-edit) would match the "add, edit, delete" spec.
- Status: use a text label next to each dot ("Unknown", "Up", "Down").

## What worked well

- Menu button opens the nav drawer; the drawer closes again.
- Popup dialog ("A popup over the page") fits the 375 px height, shows a close X and a "Got it" button, and Escape closes it.
- Command palette (Ctrl+K) opens with a search field and a scrollable list (Go to components, Go to offline list, Toggle theme, Toggle offline mode, Show a notification, Open the wiki).
- Offline list: Enter adds an item and keeps focus in the field; Mark as done and Delete buttons are present.
- Components page: buttons and the dropdown/input row wrap without clipping at this width.
- 404 page: the three suggestion buttons link to working pages.
- The 3D (React Three Fiber) demo renders a knot in the demo page with no errors from the scene.
- Requests on the main pages all returned 200 or 204 (except the listed 404 and the aborted DELETE).

## Not tested

- Sizes 812x375, 915x412, 932x430 (same class, not run).
- Keyboard flow with Tab, Enter, Esc and arrow keys across the whole page; only Escape and Ctrl+K were pressed.
- Full scroll of every page at this height; the screenshot scale made this unreliable.
- Light theme across all pages; only the demo theme button was read.
- Language switching: no FR/EN control was found in the pane.
- Offline mode (Toggle offline mode, queued sync) and Refresh.
- Real device touch gestures.
- The system and roadmap pages were checked by screenshot only.
- Data changes were limited to the demo list: one test item added and deleted.

## Status (fix pass 2026-12-17)

1. /design/url-structure 404: fixed (301 redirect to /design/urls via scripts/routes.mjs, written to dist/_redirects).
2. Placeholder quote: fixed (muted dashed "Quote coming" slot).
3. Delete outcome unclear: not reproduced as a bug (only the chosen id is removed; shared list was changed by other testers); Delete now has an Undo snackbar and a unit test.
4. Three 404s on demo load: not reproduced locally (no failed requests with a fresh build).
5. Theme differs between pages: not reproduced (shared apds:theme).
6. "Vetos" in 404: fixed (labelled list of real routes).
7. Status dots without word: fixed (Working, Down or Checking next to each dot).
8. No edit control: fixed (pencil and tap-to-edit, Enter saves, Escape cancels).
Suggestions taken: thin 44 px top bar in landscape, Ctrl K hint hidden on touch.
