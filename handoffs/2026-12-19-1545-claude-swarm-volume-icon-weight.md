# Volume icon no longer pulls the whole icon set

## Asked

APDS swarm (Alex, 2026-12-19), backlog item P2: `VvdIcon` pulls a 192 KB JSON into every app that uses VolumeIcon.

## Plan

- [x] Measure: a Vite build importing only `Button` from @blue-design/ui is 26 KB with no icon data (tree-shaking works); importing only `VolumeIcon` was 189 KB raw, 34 KB gzip
- [x] `VvdGlyph` draws a glyph from its elements; `VvdIcon` keeps the full set and uses it
- [x] `VolumeIcon` uses a four-glyph subset (`volumeGlyphs.ts`); a test checks it equals vvd-icons.json and that both icons render the same SVG
- [x] Re-measure: VolumeIcon alone is 2.1 KB raw, 1 KB gzip

## Decisions

- Subset copy plus a parity test, rather than splitting the JSON into 300 files: one small file, and the JSON stays the source of truth.
- `VvdGlyph` is exported so an app that needs a handful of glyphs can do the same.
- The site itself still ships the full set (its gallery shows every icon); the gain is for apps.

## Files touched

- packages/ui/src/VvdGlyph.tsx, VvdIcon.tsx, VolumeIcon.tsx, volumeGlyphs.ts, volumeGlyphs.test.tsx, index.ts; CHANGELOG.md

## Changelog line

Apps with a volume slider or mixer download about 34 KB less: the speaker icon no longer loads the whole icon set.
  fr: Les applications avec un curseur de volume ou un mélangeur téléchargent environ 34 Ko de moins : l’icône de haut-parleur ne charge plus tout le jeu d’icônes.

## Retro

Duration: 15 min; Verified how: tree-shake builds before and after, vitest ui/audio/shell 422 passed, tsc, check.mjs, biome, site build within budget; Wasted time on: nothing; Faster next time: measure tree-shaking before assuming a barrel leak; Perfect? yes; Follow-up: none.
