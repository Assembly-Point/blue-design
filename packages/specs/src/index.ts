/**
 * index.ts: public entry point of @blue-design/specs, the catalogue of component specs.
 *
 * Context: one ComponentSpec per component (contract in @blue-design/core). The builder palette, the
 * wiki catalogue, the Vetos variants and /design/components.json are all generated from
 * BUILTIN_SPECS, so there is no second hand-kept list.
 */
export * from './builtin';
export * from './builtin.fr';
export * from './icons';
export * from './manifest';
export * from './react';
