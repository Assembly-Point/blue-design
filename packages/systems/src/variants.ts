import { assistantVariants } from './assistant/variants';
import { automationVariants } from './automations/variants';
import type { VariantMeta } from './kit';
import { mapVariants } from './map/variants';
import { onboardingVariants } from './onboarding/variants';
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
];
