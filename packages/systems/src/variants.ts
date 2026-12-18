/**
 * variants.ts: the combined list of every system's design options, for the gallery
 *
 * Context: each system (save, automations, assistant, map, onboarding, profile) offers several
 * design options that the team compares and votes on. Those options live next to each system, in
 * its own variants file. This file joins them into one list, so the gallery reads a single source.
 * What it implements: one exported array, variants, built by spreading each system's list in turn.
 * The order here is the order the gallery shows them in.
 * Gotcha: a new system must be added here as well, or its options will not appear in the gallery.
 */
import { assistantVariants } from './assistant/variants';
import { automationVariants } from './automations/variants';
import type { VariantMeta } from './kit';
import { mapVariants } from './map/variants';
import { onboardingVariants } from './onboarding/variants';
import { printVariants } from './print/variants';
import { profileVariants } from './profile/variants';
import { saveVariants } from './save/variants';

export type { VariantMeta } from './kit';
export const variants: VariantMeta[] = [
  ...saveVariants,
  ...automationVariants,
  ...assistantVariants,
  ...mapVariants,
  ...onboardingVariants,
  ...profileVariants,
  ...printVariants,
];
