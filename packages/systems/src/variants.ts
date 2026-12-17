import { assistantVariants } from './assistant/variants';
import { automationVariants } from './automations/variants';
import type { VariantMeta } from './kit';
import { saveVariants } from './save/variants';

export type { VariantMeta } from './kit';
export const variants: VariantMeta[] = [
  ...saveVariants,
  ...automationVariants,
  ...assistantVariants,
];
