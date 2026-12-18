/**
 * index.ts: public entry point of @blue-design/systems, the ready-made feature "systems" apps can drop in
 *
 * Context: a system is a whole feature (saving, automations, an assistant, a map, onboarding,
 * a profile) that several Blue Design apps need the same way. This package is the Systems layer of the
 * wiki: each folder builds one feature from the shared kit, so an app adds it instead of rebuilding it.
 * Apps import from '@blue-design/systems' only, and the folders below stay private.
 * What it exposes: the assistant, automations, kit (shared buttons and card styles), map, onboarding,
 * profile and save modules. Each one re-exports its own public parts from its index.ts.
 * Gotcha: this file only re-exports, so importing it has no side effects. The gallery reads the
 * combined variants list from variants.ts, not from here.
 */
import './storage-keys';

export * from './assistant';
export * from './automations';
export * from './kit';
export * from './map';
export * from './onboarding';
export * from './print';
export * from './profile';
export * from './save';
