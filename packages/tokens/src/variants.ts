/**
 * variants.ts: the catalogue of the @blue-design/tokens variants (the theme picker in its looks, and the
 * blue-light filter), each with a name and a short note.
 *
 * Context: Blue Design documents each component in several variants. apps/builder finds every variants file
 * under packages by glob and lists these entries, so this file is the list for @blue-design/tokens.
 * What it implements: VariantMeta (id, component name, variant name, a one-line note and a render
 * function) and the variants array. Its renders show ThemePicker in each of its looks.
 * Gotcha: keep ids unique and add every new variant here, or it will be missing from the builder.
 */
import { createElement, type ReactNode } from 'react';
import { ThemePicker } from './ThemePicker';

export interface VariantMeta {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
}

export const variants: VariantMeta[] = [
  {
    id: 'theme-picker-chips',
    component: 'ThemePicker',
    name: 'Chips',
    note: 'Compact wrapping chips with icons, best in a header menu or narrow settings panel.',
    render: () => createElement(ThemePicker, { variant: 'chips' }),
  },
];
