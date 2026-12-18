/**
 * elements.ts: the basic building blocks the builder can drop onto a page.
 *
 * Where it lives: apps/builder/src, registered once at start-up by main.tsx (registerElements).
 * Problem: a page needs plain things to start from (text, icons, buttons, images, spacing,
 * stacks). Each one must look right on the canvas and in the exported HTML, from one definition.
 * What it does: turns every ComponentSpec in @blue-design/specs (BUILTIN_SPECS) into a ComponentDef, so
 * the palette is generated from the specs and there is no second list to keep in step.
 * Gotcha: to add or change an element, edit its spec in packages/specs, not this file.
 */
import { BUILTIN_SPECS } from '@blue-design/specs';
import { type ComponentDef, registerComponent, specToDef } from './registry';

export const ELEMENTS: ComponentDef[] = BUILTIN_SPECS.map(specToDef);

export function registerElements(): void {
  for (const e of ELEMENTS) registerComponent(e);
}
