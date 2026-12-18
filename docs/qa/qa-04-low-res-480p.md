# QA 04: low resolution and tablet (640x480, 854x480, 768x1024, 1024x768)

Tester: QA agent 4 (haiku). Site: https://alderoberge.com/design/ and /design/demo/.
Method: built-in browser pane, own tab, resize_window per size, screenshots at 0.5 to 0.6 scale,
console and network logs read after each area. No code edits, no deploys. Demo list data changed
only by adding and deleting my own test items. Other testers changed the shared demo list during
the session (items appeared and vanished between my steps), so list contents are not reliable.

## Bugs

1. [medium] size 640x480, all sizes. Page /design/demo/, Ctrl+K.
   Steps: press Ctrl+K, type "wiki", press Enter.
   Expected: search field focused, typed text filters the list, Enter runs "Open the wiki".
   Saw: focus lands on the close (x) button of the palette. Typing does nothing. Enter closes the palette.

2. [medium] size 640x480, wiki pages. Hamburger drawer.
   Steps: /design/elements, click Menu, press Escape, then click the page outside the drawer.
   Expected: drawer closes. Saw: drawer stays open after Escape and after an outside click (about 2 s
   checked). Only the Menu button closes it. The drawer also has no backdrop dim.

3. [medium] size 640x480 and 768x1024, /design/ and other wiki pages. Bare-path 404 and intermittent 404.
   Steps: navigate to https://alderoberge.com/design/elements (no trailing slash).
   Expected: 307 to /design/elements/ and the page. Saw once: direct 404, tab title is the raw URL,
   so the Blue Design 404 page was not served. Same once for /design/components/. Retries returned 200
   (3 of 3). Likely a redirect or edge cache race. Not reproduced on retry.

4. [medium] all sizes, /design/philosophy/. Placeholder copy in production.
   Saw: "A quote from Ninajirachi goes here (waiting for the exact words)." Visible text, not a real quote.

5. [medium] size 640x480, /design/demo/sync. No way to edit an item.
   Steps: double-click an item name.
   Expected: an edit control or inline edit. Saw: no edit button exists (only Mark as done and Delete);
   double-click only selects the text. Add, done and delete work.

6. [low] size 640x480, wiki drawer header. Menu button overlaps the brand.
   Saw: the open drawer's hamburger button sits on top of the "Blue Design" label and hides its first letter.

7. [low] size 640x480, /design/demo/ Notifications. Error toast covers content.
   Saw: toast at bottom right takes about half the width and covers the "With an error" input and the
   Dropdown area while it is shown.

8. [low] size 640x480, /design/urls. Nested scrolling and chevron.
   Saw: the tree box has its own inner scrollbar inside the page scroll. The chevron of an expanded
   folder (/blog) still points right.

9. [low] size 768x1024, /design/nothing-here (404). Links and dead end.
   Saw: "Vetos" links to /design/vetos, an internal chart review gallery (Garder / Veto / Peut-etre
   buttons), not in the nav. "Roadmap" and "URL structure" have no French label while others do.
   The 404 has no site header or menu, so it is a dead end except for the links.

10. [low] size 640x480 and 1024x768, /design/demo/ 3D card. Console warning.
   Saw: console warning "THREE.Clock: This module has been deprecated. Use THREE.Timer instead."
   The 3D knot does render and loads from "Loading 3D".

## Suggestions

- Move focus to the palette search field when Ctrl+K opens (fixes bug 1).
- Escape and outside click should close the wiki drawer, and it should dim the page behind it (bug 2).
- At 768 portrait the sidebar takes about 150 px and leaves a cramped column. Use an icon rail there.
- At 768 portrait the Principles cards stack in one column. Two columns fit at this width.
- Put toasts at top center with a max width of about 90 %, so they do not cover the form.
- Give demo list items an edit action (pencil icon or inline edit, Enter to save, Escape to cancel).
- Show a tooltip on the "pending" badge: "Waiting to sync".
- 404 page: show the site header with the menu, and a search box.
- Translate every 404 link label, or none, so the page is consistent.
- Replace the THREE.Clock usage with THREE.Timer (bug 10).

## What worked well

- Layout switch at about 854 px: hamburger drawer below, persistent sidebar above. Clean, no overlap.
- No horizontal overflow at any size tested (document scrollWidth equals clientWidth on /design/demo/).
- Demo top bar fits on one row at 640 px with icons, brand, Ctrl+K hint and theme toggle.
- Dropdown: opens, Escape closes it, focus returns to the trigger.
- Keyboard focus ring is visible while tabbing through the demo header.
- Offline list: while offline, items show "pending" and "1 queued"; back online they sync in about 3 s.
- Light and dark theme toggle works on the demo; no contrast problem found after the transition.
- URL structure tree expands and collapses; /blog shows its children.
- 3D scene loads and renders at all sizes tested.
- 404 page: bilingual labels on most links; the list scrolls when it is taller than the viewport.

## Not tested

- Ctrl+K and theme toggle on wiki pages at low resolution (only tested on the demo).
- Language toggle: none found on the site, so not tested.
- Notification variants success, warning, info (only error was fired).
- Dialog focus return after Escape (Escape close was tested, focus return was not checked).
- Real touch input and pinch (the browser pane uses mouse events only).
- 3D scene interaction (drag, zoom); only load and render were checked.
- /design/vetos buttons (Garder / Veto / Peut-etre) were not clicked; they may write data.
- 480p landscape beyond 854x480, and 4K (outside this tester's device class).
- Screen reader behaviour.

## Status (fix pass 2026-12-17)

1. Palette focus on close button: fixed (search field focused on open).
2. Drawer Escape and outside click, no dim: fixed (Escape, outside tap, backdrop, focus trap).
3. Intermittent bare-path 404: not reproduced (edge race; the Worker redirect works locally). Deferred.
4. Placeholder copy: fixed.
5. No way to edit an item: fixed (pencil, tap-to-edit, Enter and Escape).
6. Menu button overlaps brand: fixed (top bar layout).
7. Error toast covers content: deferred (toast placement is owned by the notification work, now top right).
8. URL tree nested scroll and chevron: fixed (no inner scroll; chevron verified rotating to 90 degrees when expanded).
9. 404 dead end and Vetos label: fixed (site header added, consistent labels).
10. THREE.Clock warning: deferred (comes from the three.js and fiber versions, not our code).
