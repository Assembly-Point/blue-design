/**
 * variants.ts: the variants of every spec, offered to the Vetos page and the gallery.
 *
 * Where it lives: @apds/specs. The @apds/variants glob picks this file up with no wiring, so a
 * variant written once in a spec shows up on the Vetos page. Variants are generated, never listed
 * by hand here.
 */
import type { VariantMeta } from '@apds/variants';
import { BUILTIN_SPECS } from './builtin';
import { specToReact } from './react';

export const variants: VariantMeta[] = BUILTIN_SPECS.flatMap((spec) =>
  spec.variants.map((v) => ({
    id: v.id,
    component: spec.name,
    name: v.name,
    note: v.note,
    render: () => specToReact(spec, v.props as Record<string, unknown>),
  })),
);
