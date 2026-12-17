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
