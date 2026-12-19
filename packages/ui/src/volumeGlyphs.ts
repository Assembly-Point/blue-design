/**
 * volumeGlyphs.ts: the four speaker glyphs VolumeIcon needs, copied from vvd-icons.json.
 *
 * Why a copy: importing vvd-icons.json for four glyphs added 189 KB (34 KB gzip) to every app
 * with a volume slider. volumeGlyphs.test.ts fails when these drift from the JSON, so the JSON
 * stays the source of truth.
 */
import type { VvdElement } from './VvdGlyph';
import type { VolumeIconName } from './volumeLevel';

const SPEAKER: VvdElement = ['path', 'd="M2 9h4l5-4v14l-5-4H2z"', 's'];

export const VOLUME_GLYPHS: Record<VolumeIconName, readonly VvdElement[]> = {
  'volume-off': [SPEAKER, ['path', 'd="m15 9 5 6m0-6-5 6"', '']],
  volume: [SPEAKER, ['path', 'd="M14.5 9.5a3.5 3.5 0 0 1 0 5"', '']],
  'volume-high': [SPEAKER, ['path', 'd="M14.5 9.5a3.5 3.5 0 0 1 0 5M17 7a7 7 0 0 1 0 10"', '']],
  'volume-max': [
    SPEAKER,
    [
      'path',
      'd="M14.5 9.5a3.5 3.5 0 0 1 0 5M17 7a7 7 0 0 1 0 10M19.5 4.5a10.5 10.5 0 0 1 0 15"',
      '',
    ],
  ],
};
