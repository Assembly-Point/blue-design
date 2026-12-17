/**
 * variants.ts: the design options of the command UI (menus, palettes, history, shortcuts, search)
 *
 * Context: the team compares design options in the gallery and votes on them in the Vetos page.
 * The command kit has several of them: three context-menu shapes (floating, bottom sheet, inline
 * kebab), three palette shapes, history panels and shortcut panels. Each is declared here as a
 * variant that the registry in @apds/variants picks up.
 * What it implements: one entry per option, with a short name, a one-line note that says what makes
 * it different, and a render function that shows the matching demo from demos.tsx.
 * Gotcha: keep each id unique, because the Vetos decisions are stored under these ids.
 */
import { createElement, type ReactNode } from 'react';
import { DemoContextMenu, DemoHistory, DemoPalette, DemoShortcuts } from './componentDemos';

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
    id: 'context-menu-sheet',
    component: 'ContextMenu',
    name: 'Bottom sheet',
    note: 'Full-width sheet for phones; long-press opens it. Submenus are listed inline.',
    render: () => createElement(DemoContextMenu, { kind: 'sheet' }),
  },
  {
    id: 'context-menu-kebab',
    component: 'ContextMenu',
    name: 'Inline kebab',
    note: 'A visible three-dot button for touch and discoverability, opens under itself. Arrow Down also opens it.',
    render: () => createElement(DemoContextMenu, { kind: 'kebab' }),
  },
  {
    id: 'palette-spotlight',
    component: 'CommandPalette',
    name: 'Spotlight',
    note: 'Centered card, Ctrl+K. Scope chips (Tab cycles), mode prefixes "/" and "?", async source, AI fallback.',
    render: () => createElement(DemoPalette, { variant: 'spotlight' }),
  },
  {
    id: 'palette-topbar',
    component: 'CommandPalette',
    name: 'Top bar',
    note: 'Wide dense command bar docked to the top, built for keyboard-heavy desktop use.',
    render: () => createElement(DemoPalette, { variant: 'topbar' }),
  },
  {
    id: 'palette-sheet',
    component: 'CommandPalette',
    name: 'Bottom sheet',
    note: 'Input at the bottom within thumb reach, big targets, for mobile.',
    render: () => createElement(DemoPalette, { variant: 'sheet' }),
  },
  {
    id: 'shortcuts-rebind',
    component: 'Shortcuts',
    name: 'Rebind panel',
    note: 'Click a shortcut, press the new combo. Conflicts offer Replace or Cancel. Saved in localStorage.',
    render: () => createElement(DemoShortcuts, { kind: 'rebind' }),
  },
  {
    id: 'shortcuts-cheatsheet',
    component: 'Shortcuts',
    name: 'Cheat-sheet (?)',
    note: 'Press ? outside a field to see every bound shortcut grouped by scope.',
    render: () => createElement(DemoShortcuts, { kind: 'cheat' }),
  },
  {
    id: 'history-timeline',
    component: 'History',
    name: 'Timeline',
    note: 'Every step listed with time; click to jump, compare any step with the current state.',
    render: () => createElement(DemoHistory, { kind: 'timeline' }),
  },
  {
    id: 'history-split',
    component: 'History',
    name: 'Before / after',
    note: 'Side-by-side before and after of the last change, with undo and redo.',
    render: () => createElement(DemoHistory, { kind: 'split' }),
  },
  {
    id: 'history-scrub',
    component: 'History',
    name: 'Scrubber',
    note: 'Drag a slider through time and see the diff against now. Release to jump there.',
    render: () => createElement(DemoHistory, { kind: 'scrub' }),
  },
];
