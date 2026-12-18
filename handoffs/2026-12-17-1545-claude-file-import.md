# Reusable drag and drop, file import and conversion

## Asked

Drag and drop, import files, etc. as reusable logic: full page or one area, file type filters, automatic conversion, on-device conversion, import or just link.

## Plan

- [x] accept matching (extensions, wildcards, MIME)
- [x] converter registry, built-ins: image to webp/png/jpeg (canvas), csv to json; `local: false` converters skipped unless `localOnly: false`
- [x] ingestFiles: import / link / auto (size or type), reject reasons, readAs, convert rules; ingestUrls links dropped URLs without fetching
- [x] useFileDrop (page or ref target, paste, picker, folders) and FileDropZone
- [x] tests

## Decisions

- Lives in packages/ui/src/files, exported from @blue-design/ui.
- Link mode never reads or converts the file (object URL only). Conversion failure keeps the original and sets convertError.
- No default labels in FileDropZone: callers pass translated text.

## Files touched

- packages/ui/src/files/* (new), packages/ui/src/index.ts (one export line)

## Retro

Duration: 20 min; Verified how: vitest (8 tests), biome, tsc; not run in a browser (no demo wired, demo files are dirty from other agents); Perfect? no; Follow-up: see OPEN.md
