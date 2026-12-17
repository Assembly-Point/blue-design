/**
 * elements.ts: the basic building blocks the builder can drop onto a page.
 *
 * Where it lives: apps/builder/src, registered once at start-up by main.tsx (registerElements).
 * Problem: a page needs plain things to start from (text, icons, buttons, images, spacing,
 * stacks). Each one must look right on the canvas and in the exported HTML, from one definition.
 * What it does: ELEMENTS lists each element as a ComponentDef with a Zod schema (its editable
 * props), defaults, and two renderers: one for React (canvas) and one for HTML (export). ICONS
 * holds inline SVG paths so an exported page needs no icon font. svgIcon() builds an icon string.
 * Gotcha: the icon names are the only valid values for the icon prop, so add a path to ICONS
 * before adding a name to the schema.
 */
import { z } from 'zod';
import { type ComponentDef, defineElement, esc, registerComponent } from './registry';
import { SHAPES } from './shapes';

/** Lucide-style 24px paths, kept inline so exported pages need no icon font. */
export const ICONS: Record<string, string> = {
  none: '',
  check: '<path d="M20 6 9 17l-5-5"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  heart:
    '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};
export const ICON_NAMES = Object.keys(ICONS);

export const svgIcon = (name: string, size = 18): string =>
  `<svg class="ap-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="#8b949e" fill-opacity=".25"/><path d="m110 120 40-45 30 32 18-18 32 31z" fill="#8b949e" fill-opacity=".6"/><circle cx="125" cy="62" r="12" fill="#8b949e" fill-opacity=".6"/></svg>',
)}`;

const tone = (t: string) => `var(--ap-${t === 'fg' ? 'fg' : t},#888)`;
const TONES = ['fg', 'mute', 'acc'] as const;
const SIZE_PX = { xs: 12, sm: 14, md: 16, lg: 20, xl: 28, xxl: 40 } as const;

const box = defineElement({
  id: 'box',
  name: 'Box',
  icon: 'square',
  category: 'Layout',
  container: true,
  schema: z.object({
    as: z.enum(['div', 'section', 'article', 'aside', 'header', 'footer', 'nav', 'main']),
    padding: z.number().min(0).max(96).describe('Padding'),
    radius: z.number().min(0).max(48).describe('Radius'),
    background: z.enum(['none', 'panel', 'acc']),
    border: z.boolean(),
    width: z.string().describe('Width (css, e.g. 320px or 100%)'),
  }),
  defaults: { as: 'div', padding: 16, radius: 10, background: 'panel', border: true, width: '' },
  el: (p) => ({
    tag: p.as,
    attrs: { class: 'ap-box' },
    style: {
      padding: p.padding,
      borderRadius: p.radius,
      background: p.background === 'none' ? undefined : `var(--ap-${p.background},#888)`,
      color: p.background === 'acc' ? 'var(--ap-acc-fg,#fff)' : undefined,
      border: p.border ? '1px solid var(--ap-line,#d8dee4)' : undefined,
      width: p.width || undefined,
      minHeight: 32,
      minWidth: 96,
    },
  }),
});

const text = defineElement({
  id: 'text',
  name: 'Text',
  icon: 'type',
  category: 'Content',
  schema: z.object({
    text: z.string().describe('Text'),
    as: z.enum(['p', 'h1', 'h2', 'h3', 'span']),
    size: z.enum(['xs', 'sm', 'md', 'lg', 'xl', 'xxl']),
    weight: z.enum(['400', '500', '600', '700']),
    tone: z.enum(TONES),
    align: z.enum(['left', 'center', 'right']),
  }),
  defaults: { text: 'Text', as: 'p', size: 'md', weight: '400', tone: 'fg', align: 'left' },
  el: (p) => ({
    tag: p.as,
    text: p.text,
    attrs: { class: 'ap-text' },
    style: {
      fontSize: SIZE_PX[p.size],
      fontWeight: p.weight,
      color: tone(p.tone),
      textAlign: p.align === 'left' ? undefined : p.align,
    },
  }),
});

const button = defineElement({
  id: 'button',
  name: 'Button',
  icon: 'mouse-pointer-click',
  category: 'Actions',
  schema: z.object({
    label: z.string().describe('Label'),
    variant: z.enum(['primary', 'secondary', 'ghost']),
    icon: z.enum(ICON_NAMES as [string, ...string[]]),
    href: z.string().describe('Link (empty makes a button)'),
  }),
  defaults: { label: 'Button', variant: 'primary', icon: 'none', href: '' },
  el: (p) => ({
    tag: p.href ? 'a' : 'button',
    attrs: {
      class: 'ap-btn',
      'data-variant': p.variant,
      href: p.href || undefined,
      type: p.href ? undefined : 'button',
    },
    html: `${p.icon !== 'none' ? svgIcon(p.icon) : ''}<span>${esc(p.label)}</span>`,
  }),
});

const input = defineElement({
  id: 'input',
  name: 'Input',
  icon: 'text-cursor-input',
  category: 'Forms',
  schema: z.object({
    label: z.string().describe('Label'),
    name: z.string().describe('Field name'),
    type: z.enum(['text', 'email', 'password', 'number', 'search']),
    placeholder: z.string(),
  }),
  defaults: { label: 'Label', name: 'field', type: 'text', placeholder: '' },
  el: (p) => ({
    tag: 'label',
    attrs: { class: 'ap-field' },
    html: `<span>${esc(p.label)}</span><input class="ap-input" type="${esc(p.type)}" name="${esc(p.name)}" placeholder="${esc(p.placeholder)}">`,
  }),
});

const image = defineElement({
  id: 'image',
  name: 'Image',
  icon: 'image',
  category: 'Content',
  schema: z.object({
    src: z.string().describe('Image URL'),
    alt: z.string().describe('Alt text'),
    width: z.number().min(16).max(1600).describe('Width'),
    radius: z.number().min(0).max(48).describe('Radius'),
    fit: z.enum(['cover', 'contain']),
  }),
  defaults: { src: PLACEHOLDER, alt: 'Placeholder image', width: 240, radius: 8, fit: 'cover' },
  el: (p) => ({
    tag: 'img',
    attrs: { class: 'ap-img', src: p.src, alt: p.alt },
    style: { width: p.width, borderRadius: p.radius, objectFit: p.fit },
  }),
});

const stack = defineElement({
  id: 'stack',
  name: 'Stack',
  icon: 'rows-3',
  category: 'Layout',
  container: true,
  schema: z.object({
    direction: z.enum(['column', 'row']),
    gap: z.number().min(0).max(64).describe('Gap'),
    align: z.enum(['stretch', 'flex-start', 'center', 'flex-end']),
    justify: z.enum(['flex-start', 'center', 'space-between', 'flex-end']),
    wrap: z.boolean(),
    padding: z.number().min(0).max(96).describe('Padding'),
  }),
  defaults: {
    direction: 'column',
    gap: 12,
    align: 'stretch',
    justify: 'flex-start',
    wrap: false,
    padding: 0,
  },
  el: (p) => ({
    tag: 'div',
    attrs: { class: 'ap-stack' },
    style: {
      flexDirection: p.direction,
      gap: p.gap,
      alignItems: p.align,
      justifyContent: p.justify,
      flexWrap: p.wrap ? 'wrap' : undefined,
      padding: p.padding || undefined,
      minHeight: 24,
      minWidth: 96,
    },
  }),
});

const grid = defineElement({
  id: 'grid',
  name: 'Grid',
  icon: 'layout-grid',
  category: 'Layout',
  container: true,
  schema: z.object({
    columns: z.number().int().min(1).max(12).describe('Columns'),
    gap: z.number().min(0).max(64).describe('Gap'),
    padding: z.number().min(0).max(96).describe('Padding'),
  }),
  defaults: { columns: 2, gap: 12, padding: 0 },
  el: (p) => ({
    tag: 'div',
    attrs: { class: 'ap-grid' },
    style: {
      gridTemplateColumns: `repeat(${p.columns},minmax(0,1fr))`,
      gap: p.gap,
      padding: p.padding || undefined,
      minHeight: 24,
      minWidth: 96,
    },
  }),
});

const icon = defineElement({
  id: 'icon',
  name: 'Icon',
  icon: 'shapes',
  category: 'Content',
  schema: z.object({
    name: z.enum(ICON_NAMES.filter((n) => n !== 'none') as [string, ...string[]]),
    size: z.number().int().min(12).max(96).describe('Size'),
    tone: z.enum(TONES),
    label: z.string().describe('Accessible label (empty hides it from readers)'),
  }),
  defaults: { name: 'star', size: 24, tone: 'acc', label: '' },
  el: (p) => ({
    tag: 'span',
    attrs: {
      class: 'ap-icon',
      role: p.label ? 'img' : undefined,
      'aria-label': p.label || undefined,
    },
    style: { color: tone(p.tone), lineHeight: 0 },
    html: svgIcon(p.name, p.size),
  }),
});

export const ELEMENTS: ComponentDef[] = [
  box,
  text,
  button,
  input,
  image,
  stack,
  grid,
  icon,
  ...SHAPES,
];

export function registerElements(): void {
  for (const e of ELEMENTS) registerComponent(e);
}
