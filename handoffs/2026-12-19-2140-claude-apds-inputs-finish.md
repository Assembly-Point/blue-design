# Finish APDS inputs and visual check

Moved here from the Who's Right repo (docs/handoffs) on 2026-12-19.

## Asked
Card RadioGroup, Textarea hideLabel, bare Slider, FileDropZone, light contrast for amber/teal/violet/coral, then look at every screen.

## Done
- [x] APDS main 0cc2499: RadioGroup variant card (checkmark, onDeselect, option ariaLabel), Textarea hideLabel, Slider hideLabel, tests
- [x] PersonaPicker, PersonaEditor (animal, colour), Result "view as" use RadioGroup card; roving.ts only used by Breathe now
- [x] 9 textareas use Textarea (Chat composer kept: it draws its own ring); EffortPicker and ReviewReplay use Slider; .sr-slider CSS removed
- [x] Party colour contrast was fixed on main by another thread (PARTY_COLORS_LIGHT); my duplicate change was dropped
- [x] Screens: 12 routes x 320/375/768/1440/1920 x light/dark(subset) x EN/FR rendered: no overflow, no page errors; persona editor, history, ask, review looked at

## Not done
- Calm Breathe chips keep their own look (calm scene has its own palette).
- FileDropZone: useShotIntake already does drop, paste and HEIC decoding; wiring it would double-ingest. Hidden inputs behind buttons stay.
- Moment colours in tokens.css (--sr-moment-*) were not re-checked for light contrast.
- Only a subset of screens was opened by eye; the rest were checked for overflow only.

## Retro
Verified how: npm run check green; Playwright overflow scan. Perfect? no.
