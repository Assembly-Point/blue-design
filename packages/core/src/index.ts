/**
 * index.ts: public entry point of @apds/core
 *
 * Context: packages/core is the plumbing every APDS app and the Worker share, so the same
 * rules apply everywhere: one fetch helper, one set of Zod schemas, one offline sync engine.
 * Apps import from '@apds/core' only, never from the files below, so the layout can change.
 * This file just re-exports: the JSON fetch helper (api), the ready-made items list (items),
 * the shared schemas (schemas), the sync engine (sync) and the validate helper (validate).
 * Re-exports only, so importing it has no side effects.
 */
export * from './api';
export { createItemSync } from './items';
export * from './schemas';
export * from './storage';
export * from './spec';
export * from './sync';
export * from './validate';
