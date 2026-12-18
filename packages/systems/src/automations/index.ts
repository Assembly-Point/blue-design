/**
 * index.ts: public entry point of the automations system (build and run small workflows)
 *
 * Context: Blue Design apps can offer automations, for example "every morning, make a digest and save it as a
 * note". Apps import from '@blue-design/systems' and do not reach into these files, so the screens, the engine
 * and the model can change independently.
 * What it exposes: the screens (AutomationsUI), the run engine (engine) and the pure workflow model
 * (model), which holds the node types, the wires and the registry of available nodes.
 * Gotcha: this file only re-exports, so importing it has no side effects. The demo variants are in
 * variants.tsx and are not re-exported here.
 */
export * from './AutomationsUI';
export * from './engine';
export * from './model';
