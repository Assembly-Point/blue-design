/**
 * variants.ts: the catalogue of every @blue-design/shell variant, each with a name and a short note.
 *
 * Context: Blue Design documents each component in several variants (the update strip or pill, the
 * compact or full mixer, the settings window on a phone or a desktop). apps/builder finds every
 * variants file under packages by glob and lists these entries, so this file is the list for
 * @blue-design/shell.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array. Each render returns a demo from demos.tsx.
 * Gotcha: keep ids unique and add every new variant here, or it will be missing from the builder.
 */
import { createElement as h, type ReactNode } from 'react';
import {
  DemoCi,
  DemoCredits,
  DemoLicenses,
  DemoMixer,
  DemoSettings,
  DemoShell,
  DemoSplash,
  DemoUpdate,
} from './demos/componentDemos';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'shell-frame',
    component: 'AppShell',
    name: 'Full frame',
    note: 'Top bar, resizable panels, tabbed dock, phone bar.',
    render: () => h(DemoShell),
  },
  {
    id: 'settings-sidebar',
    component: 'SettingsWindow',
    name: 'Sidebar',
    note: 'Sections on the left on a wide screen, a sideways strip on a phone.',
    render: () => h(DemoSettings, { variant: 'sidebar' }),
  },
  {
    id: 'update-strip',
    component: 'UpdateBanner',
    name: 'Strip',
    note: 'Full-width strip with the notes and Reload.',
    render: () => h(DemoUpdate, { kind: 'strip' }),
  },
  {
    id: 'ci-pill',
    component: 'CiPill',
    name: 'CI pill',
    note: 'Queued, running with an estimate (median, capped at 95%), done.',
    render: () => h(DemoCi),
  },
  {
    id: 'mixer-strips',
    component: 'AudioMixer',
    name: 'Vertical strips',
    note: 'One fader per bus and a main one, like a console.',
    render: () => h(DemoMixer, { strips: true }),
  },
  {
    id: 'credits-roll',
    component: 'Credits',
    name: 'Roll',
    note: 'Credits that roll and pause on hover.',
    render: () => h(DemoCredits, { roll: true }),
  },
  {
    id: 'licenses',
    component: 'Licenses',
    name: 'Licences page',
    note: 'Blue Design licence and third-party notices.',
    render: () => h(DemoLicenses),
  },
  {
    id: 'splash',
    component: 'Splash',
    name: 'Splash screen',
    note: 'Shown only after a delay, can be skipped, still when motion is reduced.',
    render: () => h(DemoSplash),
  },
];
