/**
 * variants.ts: the demo variants of the adaptive performance pieces, for the design wiki
 * The design system documents each component in several variants, and this file lists those variants for the adaptive performance package.
 * Each entry has an id, a component name, a short name, a note and a render function that returns the live element.
 * The wiki uses the list to show every variant side by side, so a new look is added here once and appears on the page.
 * Layout helpers (stack and row) keep the demo spacing consistent without any CSS file.
 * Nothing in this file changes app behaviour: it only exists to show the pieces on the components page.
 */

import { createElement as h, type ReactNode } from 'react';
import { EconomyBadge, EconomyButton } from './EconomyBadge';
import { AdaptivePerformancePanel, DeviceSimulator, Fps, ModeSwitch, UndoStrip } from './Panel';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

const stack = (...kids: ReactNode[]) =>
  h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' } },
    ...kids,
  );
const row = (...kids: ReactNode[]) =>
  h(
    'div',
    { style: { display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' } },
    ...kids,
  );

export const variants: VariantMeta[] = [
  {
    id: 'adaptive-panel',
    component: 'AdaptivePerformancePanel',
    name: 'Full panel',
    note: 'Mode, Auto/Full/Balanced/Economy switch, live signals, effect toggles, Why list and Reset. The Performance section of settings.',
    render: () => h(AdaptivePerformancePanel, { simulator: true }),
  },
  {
    id: 'adaptive-badge',
    component: 'EconomyBadge',
    name: 'Badge and top bar button',
    note: 'Battery with a leaf. The badge appears only in economy; the icon button is always in the top bar and opens the panel.',
    render: () =>
      stack(row(h(EconomyButton, null), h(EconomyBadge, null)), h(DeviceSimulator, null)),
  },
  {
    id: 'adaptive-compact',
    component: 'ModeSwitch',
    name: 'Compact switch',
    note: 'Just the segmented control, fps and the Undo strip. For a toolbar or a game menu.',
    render: () =>
      stack(
        h(ModeSwitch, { compact: true }),
        row(h(Fps, null)),
        h(UndoStrip, null),
        h(DeviceSimulator, null),
      ),
  },
];
