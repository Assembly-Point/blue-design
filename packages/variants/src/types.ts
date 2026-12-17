import type { ReactNode } from 'react';

/** What the gallery stage hands to a variant so it can follow the switches. */
export interface VariantContext {
  mode: 'light' | 'dark';
  skin: string;
  lang: 'fr' | 'en';
  scale: number;
}

/**
 * One design option for one component. Every package exports `variants: VariantMeta[]`
 * from `src/variants.ts` (or `variants.ts` at the package root).
 */
export interface VariantMeta {
  /** Unique within the component, for example `rounded`. */
  id: string;
  /** The component being compared, for example `Button`. */
  component: string;
  /** Short plain name shown on the card. */
  name: string;
  /** One sentence on what makes this option different. */
  note: string;
  render: (ctx: VariantContext) => ReactNode;
}

/** A variant plus where it came from, added by the registry. */
export interface RegisteredVariant extends VariantMeta {
  /** Package folder name, used as the layer filter. */
  layer: string;
  /** Stable key for decisions: `component/id`. */
  key: string;
}
