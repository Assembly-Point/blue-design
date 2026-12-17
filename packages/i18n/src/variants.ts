/**
 * variants.ts: the design options of the LanguageSwitcher, shown in the gallery and the Vetos page
 *
 * Context: the language switcher comes in three shapes (toggle, dropdown, segmented). The team
 * compares them side by side in the gallery and votes on which one to keep, so each shape is
 * declared here as a variant the registry in @apds/variants can pick up.
 * What it implements: one VariantMeta per shape, each with a short name, a one-line note and a
 * render function. The demo wraps the switcher in an I18nProvider fixed to French and with
 * persist turned off, so opening the gallery never changes the visitor's saved language.
 * Gotcha: every variant id must stay unique, because the Vetos decisions are stored under them.
 */
import { createElement, type ReactNode } from 'react';
import { I18nProvider } from './context';
import { LanguageSwitcher, type SwitcherVariant } from './LanguageSwitcher';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

const demo = (variant: SwitcherVariant) => () =>
  createElement(
    I18nProvider,
    { initialLocale: 'fr', persist: false },
    createElement(LanguageSwitcher, { variant }),
  );

export const variants: VariantMeta[] = [
  {
    id: 'language-switcher-toggle',
    component: 'LanguageSwitcher',
    name: 'Toggle',
    note: 'One ghost button naming the other language. Smallest footprint, for headers and toolbars.',
    render: demo('toggle'),
  },
  {
    id: 'language-switcher-dropdown',
    component: 'LanguageSwitcher',
    name: 'Dropdown',
    note: 'Menu with the current language and a check mark. Room for more languages later.',
    render: demo('dropdown'),
  },
  {
    id: 'language-switcher-segmented',
    component: 'LanguageSwitcher',
    name: 'Segmented',
    note: 'Both languages always visible as a pressed-state button group. Best in settings pages.',
    render: demo('segmented'),
  },
];
