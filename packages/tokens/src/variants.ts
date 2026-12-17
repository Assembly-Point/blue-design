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
  {
    id: 'theme-picker-list',
    component: 'ThemePicker',
    name: 'List',
    note: 'Vertical list with a check mark, easiest to read and the most keyboard friendly.',
    render: () => createElement(ThemePicker, { variant: 'list' }),
  },
  {
    id: 'theme-picker-swatches',
    component: 'ThemePicker',
    name: 'Swatch grid',
    note: 'Each skin previews itself in its own tokens, best for choosing by look.',
    render: () => createElement(ThemePicker, { variant: 'swatches' }),
  },
];
