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
