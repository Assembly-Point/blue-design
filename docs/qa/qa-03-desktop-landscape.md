# QA 03: Desktop landscape (1280x720, 1366x768, 1440x900)

Tester: Haiku QA agent, own browser tab. Live site: https://alderoberge.com/design/

Scope note: the Browser pane was hidden for most of the run, so screenshots
came back grey or timed out. Checks were done with page text, the accessibility
tree, console and network logs, DOM inspection, and ref-based clicks. No visual
judgement of layout was made. No code was edited, nothing deployed.

## Bugs

1. **medium, small** - Home page ships placeholder copy.
   Page: /design/. Steps: open /design/. Expected: real quote.
   Saw: "A quote from Ninajirachi goes here (waiting for the exact words)."

2. **medium, small** - Theme flipped to light with no click on the toggle.
   Page: /design/ then /design/demo/. Steps: load /design/ (dark), open the
   Ctrl+K palette, type "dark", press Escape, then go to /design/demo/.
   Expected: theme stays dark. Saw: localStorage `apds:theme` = light and the
   toggle read "Switch to dark theme". Could not reproduce the exact trigger.
   Suspect the typed text reached a page shortcut. Clicking the toggle works
   and persists (dark, rgb(13,17,23)).

3. **low, small** - 404 page suggestions are inconsistent.
   Page: /design/nothing-here. Saw: links are bilingual ("Philosophy · Philosophie")
   except "Roadmap", "URL structure" and "Vetos". "Vetos" (/design/vetos) is a
   chart gallery page, not a wiki section. "Demo" is missing from the list.

4. **low, small** - Roadmap stuck on "Loading" on a direct load.
   Page: /design/roadmap. Steps: navigate directly, read text. Saw: "Loading"
   twice. A second direct load rendered the full list. Intermittent, seen once.

5. **low, small** - Command palette buttons have no accessible names.
   Page: /design/demo/ after Ctrl+K. Saw: six `button` elements with no name
   in the tree (refs after the "Type a command" box).

6. **low, small** - Demo Delete has no confirmation and no undo.
   Page: /design/demo/sync/. Steps: add an item, click Delete. Saw: removed at
   once, no prompt. Expected: confirm or undo toast, per the project's own
   undo rule.

7. **low, small** - Status page shows labels with no values.
   Page: /design/status/. Saw: "API (Worker)", "Database (D1)", "Cache (KV)"
   with no status text in the page text. The build line showed. Could be a
   load timing issue; not confirmed.

## Suggestions

- Show a visible "pending" badge plus a short hint when a queued item has not synced.
- Empty Add (no text) does nothing visible. Show "This field is required", as the Input demo does.
- Add a visible focus ring on the palette and dropdown items (not checked visually).
- Name the palette buttons (for example "Open a popup") so screen readers announce them.
- Add a Demo link to the 404 suggestions.

## What worked well

- Offline list: add via Enter and via button; a POST returned 201; a Refresh
  synced ("0 queued · synced HH:MM:SS"); mark done and delete both worked.
- Dialog opens and closes with Escape. Notifications counted up ("2 in history").
- Ctrl+K palette opens (via a synthetic key event; real keypress unconfirmed).
- Theme toggle works and persists across pages.
- Keyboard focus: Tab reaches an input and a button; focus-visible outline on buttons is 2px solid.
- Unknown URL returns a real 404 status with a suggestion page.
- No console errors and no failed requests in the logs (only 200, 201, 204, 304).
- No horizontal overflow at 1280x720 (scrollWidth 1265) or 1440x900 (1425).

## Not tested

- Screenshots and visual layout review (pane hidden; grey or timed-out captures).
- 1366x768 overflow: the measured value was cut off in the output; not confirmed.
- Real Ctrl+K keypress path and arrow keys inside the palette and trees.
- Right-click context menus (not reached).
- Dropdown items "Copy", "Download" (only "Delete" was seen, and not clicked).
- 3D scene at /design/demo/ (listed, not opened).
- Light theme visuals on the wiki pages; Philosophy page content (screenshot grey).
- Language switch (no EN/FR toggle found on the pages checked).

## Status (fix pass 2026-12-17)

1. Placeholder copy: fixed ("Quote coming" slot).
2. Theme flipped by typing in palette: not reproduced (typing now goes to the focused search field, so keys cannot reach page shortcuts).
3. 404 suggestions: fixed (same English labels as the nav, Demo added).
4. Roadmap stuck on Loading: fixed (8 s timeout, two retries, error state with Try again button).
5. Palette buttons without names: fixed (aria-label on every result, Close labelled).
6. Delete without undo: fixed (Undo snackbar for 6 s).
7. Status labels without values: fixed (visible Working, Down or Checking).
Suggestions taken: pending badge tooltip "Waiting to sync", "This field is required" on empty Add.
