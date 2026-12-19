# Adopt APDS form inputs

Moved here from the Who's Right repo (docs/handoffs) on 2026-12-19.

## Goal
Add radio group, select (textarea, range, file input already existed) to APDS and replace Right's hand-built copies.

## Done
- APDS: merged RadioGroup, Select, Combobox, Tooltip and Popover to main (Assembly-Point/apds#266). Textarea, Slider and FileDropZone were already in APDS.
- Right: vendor/apds bumped to that commit. Four selects now use Select, two labelled textareas use Textarea, four radio groups (Contest, WhatIf, Debate, Write evidence visibility) use RadioGroup.

## Not done (follow-ups)
- PersonaPicker, Calm Breathe, PersonaEditor, Result keep card-style radio buttons with lib/roving.ts: RadioGroup has no card variant.
- 11 textareas with aria-label only: APDS Textarea needs a hideLabel prop first.
- Range inputs (EffortPicker, ReviewReplay) keep native: Slider needs a bare mode; ReviewReplay's arrow-key bug is separate.
- File inputs: FileDropZone not wired in (StoryInput, DataBackup, ReviewIntake).
- Screens not looked at (no browser run): check 320 and 1440, dark and light, EN and FR.
