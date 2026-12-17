/**
 * variants.tsx: the variant list for the Spinner, read by the design wiki.
 *
 * Where it lives: packages/ui. APDS shows every variant of every component on the wiki
 * (each component ships several) so the team can compare them and keep the best one.
 * This file turns the spinner kinds into that list.
 *
 * What it gives you: `variants` holds one entry per spinner kind, built from SPINNER_KINDS
 * in Spinner.tsx: an id, the component name, a display name and note, and a render function
 * that draws the spinner at 64 px. Adding a kind to SPINNER_KINDS adds it here too.
 *
 * Worth knowing: nothing in the apps imports this file at runtime. It exists for the
 * wiki only.
 */

import { I18nProvider } from '@apds/i18n/core';
import type { ReactNode } from 'react';
import { LanguageSwitcher, type SwitcherVariant } from './LanguageSwitcher';
import { SPINNER_KINDS, Spinner } from './Spinner';

type VariantMeta = {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
};

const spinnerVariants: VariantMeta[] = SPINNER_KINDS.map((k) => ({
  id: `spinner-${k.id}`,
  component: 'Spinner',
  name: k.name,
  note: k.note,
  render: () => <Spinner kind={k.id} size={64} />,
}));

const switcher = (variant: SwitcherVariant) => () => (
  <I18nProvider initialLocale="fr" persist={false}>
    <LanguageSwitcher variant={variant} />
  </I18nProvider>
);

const switcherVariants: VariantMeta[] = [
  {
    id: 'language-switcher-toggle',
    component: 'LanguageSwitcher',
    name: 'Toggle',
    note: 'One ghost button naming the other language. Smallest footprint, for headers and toolbars.',
    render: switcher('toggle'),
  },
  {
    id: 'language-switcher-dropdown',
    component: 'LanguageSwitcher',
    name: 'Dropdown',
    note: 'Menu with the current language and a check mark. Room for more languages later.',
    render: switcher('dropdown'),
  },
  {
    id: 'language-switcher-segmented',
    component: 'LanguageSwitcher',
    name: 'Segmented',
    note: 'Both languages always visible as a pressed-state button group. Best in settings pages.',
    render: switcher('segmented'),
  },
];

export const variants: VariantMeta[] = [...spinnerVariants, ...switcherVariants];
