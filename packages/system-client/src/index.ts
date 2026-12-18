/**
 * index.ts: public entry point of @blue-design/system-client
 *
 * Context: this package is the front-end side of the "system" features (sign-in, accounts, the
 * roadmap, status and build info). Apps import the system client from here and never reach into
 * the files below, so the internal split can change without breaking any app.
 * It re-exports four things: client.ts (the typed API client), hooks.ts (React Query hooks and
 * the provider), synced.ts (roadmap items that work offline) and types.ts (types inferred from the
 * Worker's Zod schemas). Re-exports only, so importing this file has no side effects.
 */
export * from './client';
export * from './hooks';
export * from './synced';
export * from './types';
