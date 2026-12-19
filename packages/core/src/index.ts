/**
 * index.ts: public entry point of @blue-design/core
 *
 * Context: packages/core is the plumbing every Blue Design app and the Worker share, so the same
 * rules apply everywhere: one fetch helper, one set of Zod schemas, one offline sync engine.
 * Apps import from '@blue-design/core' only, never from the files below, so the layout can change.
 * This file just re-exports: the JSON fetch helper (api), the ready-made items list (items),
 * the shared schemas (schemas), the sync engine (sync) and the validate helper (validate).
 * Re-exports only, so importing it has no side effects.
 */
export * from './api';
export * from './inert';
export { createItemSync } from './items';
export * from './schemas';
export * from './spec';
export * from './storage';
export * from './sync';
export * from './validate';
