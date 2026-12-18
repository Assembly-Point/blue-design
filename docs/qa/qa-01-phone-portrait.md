# QA 01: phone portrait (360x640 emulated)

Tester: Haiku 5.5, built-in browser pane, own tab (tab-3).
Sizes tested: 360x640 (the others from the brief, 375x812, 412x915, 430x932, were NOT run; see Not tested).
Site: https://alderoberge.com/design/ (wiki, demo, offline list, 404, status).
Date: 2026-12-17.

## Bugs

1. **Medium, 360x640, all wiki pages:** the hamburger "Menu" button overlaps the "Blue Design" logo. The "A" sits under the button edge.
   Steps: open https://alderoberge.com/design/philosophy at 360 wide. Look at the top-left.
   Expected: logo and menu button separated. Saw: logo touches/clipped by the 42px button.

2. **Medium, 360x640, all pages:** theme toggle is 42x30 px (below the 44px touch target).
   Steps: `querySelectorAll` on "Switch to dark/light theme" in the drawer. Expected: at least 44x44. Saw: 42x30.

3. **Medium, 360x640, demo header and all demo controls:** most controls are 30-34 px tall (Primary, Secondary, Ghost, Danger, Async save, Open a popup, Actions, nav links, Offline list Online/Refresh, Add, Delete icon). Mail icon-only button is 42x30.
   Expected: 44 px touch targets on a phone. Saw: 30-34 px.

4. **Medium, 360x640, /design/demo/:** the header wraps to two rows and shows a "Ctrl+K" hint. Phones have no Ctrl key.
   Steps: open /design/demo/ at 360 wide. Expected: no keyboard hint on touch layouts. Saw: "Ctrl+K" next to the theme button.

5. **Medium, 360x640, wiki Ctrl+K palette:** the palette opens without focus in "Go to a page". Typing "stat" did not filter or enter text.
   Steps: press ctrl+k, type "stat". Expected: search field focused, list filtered. Saw: field still empty, all 8 entries shown. (Could be a focus issue in the test browser; PLAUSIBLE.)

6. **Low, 360x640, wiki nav drawer:** Escape closed the drawer once but not on a second try (drawer stayed open after Escape, focus on the theme button).
   Steps: open Menu, click theme button, press Escape. Expected: drawer closes. Saw: drawer stayed open. (PLAUSIBLE, not reproduced on demand.)

7. **Low, /design/nothing-here (404):** the suggestion list shows bilingual labels ("Philosophy · Philosophie", "Status · État") but the main nav is English only. The list also ends with an item "Vetos" that is not in the main nav.
   Expected: the same labels as the nav, consistent language. Saw: mixed FR/EN and an extra "Vetos" link.

8. **Low, /design/demo/ Offline list, going online:** a queued item stayed "pending" after switching Offline to Online; it synced only after pressing Refresh (POST /design/api/items returned 201 after Refresh).
   Steps: Offline, add "Offline item", Online. Expected: auto-flush on reconnect. Saw: "1 queued" and "pending" until Refresh. (Could be test-browser timing; tried a 3 s wait first.)

9. **Low, /design/demo/ 3D card:** "3D (React Three Fiber)" showed "Loading 3D" for about 6 s on first load before the blue shape appeared. Not a crash. Sized small in a 360 card.

10. **Low, theme state:** the demo opened dark on the first load and later in light, with no action by me. The theme appears shared across tabs/pages, so another tester may have toggled it. Not reproduced.

## Suggestions

- Make the header a bottom tab bar on phones (Wiki, Demo, Offline list, Menu) for one-handed reach. The top-left menu is far from the thumb.
- Hide "Ctrl+K" on touch devices; show a search icon instead (the palette is still useful).
- Give the demo nav a single row: icon-only Components/Offline/Wiki at phone width, labels on tap or hover.
- Make the offline list's "Add" full-width on phones, so the input and button stack and the tap target is larger.
- Show a "synced" toast after auto-flush so the user knows a queued item went through.
- Add a visible focus ring to the palette input on open, and a Close button with a label.

## What worked well

- Wiki pages (Philosophy, Elements, Systems, Roadmap, Status) read cleanly at 360 wide; text wraps, nothing cropped.
- URL structure page: the tree is readable, fits with a scroll, and icons are clear.
- Demo components: Primary, Secondary, Ghost, Danger, Disabled, Async save, Notifications, Dropdown, Input with error all render and respond.
- Popup opens above the page; Got it, the X and Escape all dismiss it (checked Escape and the button path).
- Offline list add, mark done and delete all worked online; the Offline status pill and queue counter updated. Delete and add produced 201 and 200 responses without console errors.
- 404 page is clear with a list of ways back.
- Keyboard: Tab moved a visible focus ring across the demo nav; Enter opened the offline list.
- Console: no JS errors on the pages tested. Only the expected 404 for /design/nothing-here.

## Not tested

- Phone widths other than 360x640 (375x812, 412x915, 430x932) and landscape. Not run in this pass.
- Real keyboard overlap on a physical phone (virtual keyboard in the emulated pane was not available).
- Safe-area insets (notch, home indicator) and one-handed reach measured on a real device.
- Light theme layout checks at phone width (only seen incidentally, not walked through).
- Long text in inputs, Ctrl+K arrow-key selection, and drag/swipe gestures on the 3D card.
- Data changes: only my own test items were added and removed from the shared demo list. Other testers' items (QA 480p, QA 4K) were left in place.

## Status (fix pass 2026-12-17)

1. Menu overlaps logo: fixed (phone top bar with menu, logo, search and theme in a row; drawer sits below it).
2. Theme toggle 42x30: fixed (44x44 on touch and phones).
3. Controls 30-34 px: fixed (min 44x44 under pointer: coarse or width < 768).
4. Ctrl+K hint on touch: fixed (hint hidden on touch, search icon button shown on both apps).
5. Palette not focused: fixed (search field focused on open, typing filters; e2e covers it).
6. Drawer Escape: fixed (Escape, outside tap, dim backdrop and focus trap; e2e covers it).
7. 404 labels and Vetos: fixed (English labels, header; Demo, Builder, Vetos kept because they are real routes).
8. Queued item stays pending after Online: not reproduced (watchOnline flushes on reconnect; QA 04 saw it sync in about 3 s). Deferred.
9. 3D slow first load: deferred (lazy chunk; size now follows the container).
10. Theme differs between pages: not reproduced (shared apds:theme key, other testers share the origin).
