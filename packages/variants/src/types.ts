/**
 * types.ts: the contract every package follows to offer design options to the gallery
 *
 * Context: a component is often shown in several variants (for example rounded or square
 * buttons), and the team compares them side by side on the gallery and the Vetos page. Each
 * package declares its options in a variants file; this file says exactly what one option is.
 * What it defines: VariantMeta (the id, component, name, note and a render function a stage
 * calls), VariantContext (the mode, skin, language and scale the stage passes to render), and
 * RegisteredVariant (a VariantMeta tagged with its layer and a stable key, added by the registry).
 * Gotcha: render receives the current light or dark mode, skin, language and scale, so an option
 * must redraw itself from ctx rather than assume one theme.
 */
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
