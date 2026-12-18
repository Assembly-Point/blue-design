/**
 * variants.ts: the design options of the command UI (menus, palettes, history, shortcuts, search)
 *
 * Context: the team compares design options in the gallery.
 * The command kit has several of them: three context-menu shapes (floating, bottom sheet, inline
 * kebab), three palette shapes, history panels and shortcut panels. Each is declared here as a
 * variant that the registry in @blue-design/variants picks up.
 * What it implements: one entry per option, with a short name, a one-line note that says what makes
 * it different, and a render function that shows the matching demo from demos.tsx.
 * Gotcha: keep each id unique, because the builder and the gallery refer to variants by id.
 */
import { createElement, type ReactNode } from 'react';
import { DemoContextMenu, DemoHistory, DemoPalette, DemoShortcuts } from './demos/componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'context-menu-floating',
    component: 'ContextMenu',
    name: 'Floating',
    note: 'Opens at the pointer, clamped and flipped inside the viewport. Roving focus, submenus, Esc returns focus to the opener.',
    render: () => createElement(DemoContextMenu, { kind: 'floating' }),
  },
  {
    id: 'palette-spotlight',
    component: 'CommandPalette',
    name: 'Spotlight',
    note: 'Centered card, Ctrl+K. Scope chips (Tab cycles), mode prefixes "/" and "?", async source, AI fallback.',
    render: () => createElement(DemoPalette, { variant: 'spotlight' }),
  },
  {
    id: 'shortcuts-rebind',
    component: 'Shortcuts',
    name: 'Rebind panel',
    note: 'Click a shortcut, press the new combo. Conflicts offer Replace or Cancel. Saved on this device.',
    render: () => createElement(DemoShortcuts, { kind: 'rebind' }),
  },
  {
    id: 'history-timeline',
    component: 'History',
    name: 'Timeline',
    note: 'Every step listed with time; click to jump, compare any step with the current state.',
    render: () => createElement(DemoHistory, { kind: 'timeline' }),
  },
];
