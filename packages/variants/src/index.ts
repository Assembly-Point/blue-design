/**
 * index.ts: public entry point of @apds/variants, the registry of design options for the gallery
 *
 * Context: this package powers the "compare variants" and Vetos views. Any package that ships a
 * variants file is picked up automatically, so adding a new design option never needs wiring here.
 * What it exposes: the types (VariantMeta, RegisteredVariant), the verdict and decision rules
 * (decisions.ts), the Zod schemas for saving verdicts (schemas.ts), the pure registry helpers
 * (registry.ts), and collectVariants(), which runs the Vite glob over every package and returns
 * the merged list.
 * Gotcha: the glob is resolved at build time by Vite, so collectVariants() only works in the app
 * bundle, not in plain Node or in a test that does not run through Vite.
 */
import { buildRegistry } from './registry';
import type { RegisteredVariant } from './types';

export * from './decisions';
export * from './registry';
export * from './schemas';
export * from './types';

/**
 * Imports `variants.ts` from every package under packages/*, so a new package shows up in the
 * gallery with no wiring. Resolved by Vite at build time.
 */
export function collectVariants(): RegisteredVariant[] {
  const modules = import.meta.glob(['../../*/src/variants.{ts,tsx}', '../../*/variants.{ts,tsx}'], {
    eager: true,
  });
  return buildRegistry(modules);
}
