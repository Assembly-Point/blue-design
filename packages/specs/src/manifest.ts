/**
 * manifest.ts: the public catalogue served at /design/components.json.
 *
 * Where it lives: @blue-design/specs. scripts/build.mjs writes it to dist/design/components.json and the
 * site dev server serves it, so other apps and agents can read every component, prop, variant and
 * state without importing code. Generated from BUILTIN_SPECS, never edited by hand.
 */
import { specManifest } from '@blue-design/core';
import { BUILTIN_SPECS } from './builtin';

export const componentsManifest = specManifest(BUILTIN_SPECS);
