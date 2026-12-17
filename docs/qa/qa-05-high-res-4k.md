# QA 05: High resolution (1920x1080, 2560x1440, 3840x2160)

Tester: Haiku QA agent. Method: built-in browser pane, own tab (tab-6), resize_window per size, reload per size. Screenshots at 0.5 to 0.6 scale, layout measured with getComputedStyle and getBoundingClientRect. Console and network checked. Dpr was 1 in every run (emulated), so real 4K pixel density was not tested.

## Bugs

1. **[medium] Content is never capped, so wiki text and cards float in a huge empty area.** Size: 1920, 2560, 3840. Page: `/design/philosophy/`, `/design/urls/`, `/design/roadmap/`. Steps: open the page at each size. `main` is 1664px wide at 1920 and 3584px wide at 3840, with `max-width: none`. Expected: a readable measure (about 60 to 80 characters, roughly 720 to 960px) centred or with a wider grid. Saw: the principle cards and the roadmap columns sit in the left half to two-thirds, the right third is empty, and the longest paragraph is 768px at 1920. At 3840 the content block is about 20% of the screen width.

2. **[medium] Demo column and 3D scene stay fixed at 856px and 814x192 at every size.** Size: 1920, 2560, 3840. Page: `/design/demo/`. Steps: load the demo at each size and measure `main` and the `canvas`. Expected: the component column and the 3D preview grow with the viewport, or at least the 3D panel is taller on large screens. Saw: column 856px (22% of 3840), canvas 814x192 CSS px and buffer 814x192 at all three sizes, so the 3D object is about 40px tall in a 192px card on 1920 and looks tiny at 4K.

3. **[medium] Canvas and text are not sized for high density.** Size: 3840 (and any real 4K display). Page: `/design/demo/`. Steps: measure `devicePixelRatio` and the canvas buffer. Saw: buffer equals CSS size (814x192, dpr 1). On a real 2x or 3x display the 3D scene and its edges would be upscaled and blurry. Not confirmed on a real display; emulation only.

4. **[low] Text is fixed px and too small at high resolution.** Size: 2560, 3840. Pages: all wiki pages and the demo. Steps: measure the smallest text. Saw: smallest text is 14px (button labels, the `/design/api/health` line on Status, the Ctrl+K hint). Body is 15px and paragraphs 17px, with no `clamp()` or `vw` scaling. At 3840 the page reads as tiny on screen.

5. **[low] Dropdown menu and command palette text at 15px, small at 1920.** Size: 1920. Page: `/design/demo/`. Saw: the Actions menu (Copy, Download, Delete) is 192px wide with 15px text, and the Ctrl+K palette is about 230px wide at 1920. Both work, but they look undersized next to the 1920 layout.

6. **[low, not confirmed] Theme looked light on the offline list while the wiki was dark.** Size: 1920. Page: `/design/demo/sync/` opened after the wiki and components pages were dark. The button read "Switch to dark theme", so the list was in light mode. It may have been toggled by another tester sharing the origin. Not reproduced on a clean profile.

7. **[low] 404 page lists "Vetos" without a clear label.** Size: 1920. Page: `/design/nothing-here`. Saw: the list ends with "Vetos", which is not in the main nav and has no translation. Check whether it is a real target.

## Suggestions

- Add a `max-width` (about 960px for prose, 1200px for grids) and centre the content, so 1920 and 4K look the same.
- Scale the base type with `clamp()` or a root size step at 2560 and above, so 14px labels do not drop to small type on 4K.
- Make the 3D preview height responsive (for example `aspect-ratio` or `vh`), and set the canvas `dpr` to `min(devicePixelRatio, 2)`.
- Make the demo column grow with the window (or use a two-column layout at 1920 and up) so there is less dead space on the sides.
- Add a visible "edit" action to the offline list. Double-click only selects text, and no edit control exists.
- Check the reported "Vetos" 404 link target.

## What worked well

- Offline list works end to end at 1920: add (Enter, POST 201), go offline (`1 queued`, `pending`), go back online (`0 queued · synced hh:mm:ss`), delete. No console errors.
- Ctrl+K opens the command palette with commands and closes on Escape.
- Actions dropdown opens with Copy, Download, Delete and closes on Escape. The popup opens and closes with Escape.
- Light/dark toggle works at 3840 on the demo page and restores cleanly.
- Keyboard Tab reaches header controls with a visible 2px outline.
- 404 page is centred with a clear title and a list of real pages.
- Console showed no errors and network showed only 200, 201, 204 and 304 responses on the pages visited.

## Not tested

- Real 4K or Retina display density (emulation was dpr 1).
- Frame rate and GPU load of the 3D scene at 4K (no performance tooling in the pane).
- Light theme on wiki pages at each size (only the demo was toggled).
- Ctrl+K palette commands beyond opening and closing (no navigation to each target).
- Edit flow in the offline list (no edit control found).
- The URL structure tree and Status rows were viewed only at 1920, not clicked at 4K.
- Screenshot readability at 480p and 1080p portrait widths (other testers' scope).

## Status (fix pass 2026-12-17)

1. Content never capped: fixed (wiki content max 72rem, centred; intro text capped at 48rem).
2. Demo column and 3D fixed size: fixed (demo grows to 6xl at 1500 px and 96rem at 2200 px, two columns on wide screens; the 3D box is 36vh tall and the canvas fills it, measured 1807x518 at 2560).
3. Canvas density: fixed in the 3D quality rig (dpr clamp [1, 2]); not testable on a real 2x display here.
4. Fixed px text: fixed (root size grows with the screen from 16 px to 26 px; text sizes use rem).
5. Dropdown and palette small at 1920: fixed by the root scaling.
6. Theme differs: not reproduced (shared origin).
7. 404 Vetos label: fixed.
