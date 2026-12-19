/**
 * builtin.ts: the specs of the starter elements the builder, wiki and Vetos page all read.
 *
 * Where it lives: @blue-design/specs. Each entry is one ComponentSpec from @blue-design/core: props schema,
 * defaults, structure (el), variants, states, a11y notes and wiki copy in one place.
 * Problem: the builder palette, the wiki and the Vetos page each kept their own list.
 * What it does: BUILTIN_SPECS is the single list; everything else is generated from it.
 * Gotcha: el() describes structure only. Colours come from --ap-* tokens, never hard-coded, and
 * visible words come from props or message keys, never from literals here (the spec test scans it).
 */
import { defineSpec, esc } from '@blue-design/core';
import { z } from 'zod';
import { ICON_NAMES, PLACEHOLDER, svgIcon } from './icons';

// The builder defines --ap-fg, --ap-mute and --ap-acc in its own output. Pages that do not define them fall back to the site tokens, which keep their contrast.
const SITE_TOKEN: Record<string, string> = {
  fg: '--ap-text',
  mute: '--ap-text-muted',
  acc: '--ap-accent',
};
const tone = (t: string) => `var(--ap-${t},var(${SITE_TOKEN[t] ?? '--ap-text'},#888))`;
const TONES = ['fg', 'mute', 'acc'] as const;
const SIZE_PX = { xs: 12, sm: 14, md: 16, lg: 20, xl: 28, xxl: 40 } as const;

const box = defineSpec({
  id: 'box',
  layer: 'element',
  variants: [
    { id: 'panel', name: 'Panel', note: 'A framed surface on the panel colour.', props: {} },
    {
      id: 'accent',
      name: 'Accent',
      note: 'Filled with the accent colour for emphasis.',
      props: { background: 'acc' },
    },
    {
      id: 'plain',
      name: 'Plain',
      note: 'No background or border, only spacing.',
      props: { background: 'none', border: false },
    },
  ],
  states: {
    empty: 'Shows its minimum size so an empty container stays droppable.',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is not interactive',
  },
  a11y: ['Pick the landmark tag (section, nav, main) that matches the content.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'A container that groups content on a surface.',
    fr: 'Un conteneur qui regroupe du contenu sur une surface.',
  },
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
      // The accent itself is a text colour (bright mint in dark mode); a filled box takes the solid one.
      background:
        p.background === 'acc'
          ? 'var(--ap-acc-solid,var(--ap-accent-solid,#0b6b4c))'
          : p.background === 'none'
            ? undefined
            : `var(--ap-${p.background},#888)`,
      color: p.background === 'acc' ? 'var(--ap-acc-fg,#fff)' : undefined,
      // Text elements set their own colour from --ap-fg, so the box hands them the one that reads on the accent.
      '--ap-fg': p.background === 'acc' ? 'var(--ap-acc-fg,#fff)' : undefined,
      border: p.border ? '1px solid var(--ap-line,#d8dee4)' : undefined,
      width: p.width || undefined,
      minHeight: 32,
      minWidth: 96,
    },
  }),
});

const text = defineSpec({
  id: 'text',
  layer: 'element',
  variants: [
    { id: 'body', name: 'Body', note: 'Regular paragraph text.', props: {} },
    {
      id: 'heading',
      name: 'Heading',
      note: 'A large heading.',
      props: { as: 'h2', size: 'xl', weight: '700' },
    },
    {
      id: 'muted',
      name: 'Muted',
      note: 'Quiet secondary text.',
      props: { tone: 'mute', size: 'sm' },
    },
  ],
  states: {
    empty: 'n/a: empty text renders nothing',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it shows whatever string it is given',
    disabled: 'n/a: it is not interactive',
  },
  a11y: [
    'Choose the heading level (h1 to h3) by document outline, not by size.',
    'Text and background keep a 4.5:1 contrast.',
  ],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'Text with a size, weight and tone from the tokens.',
    fr: 'Du texte avec une taille, une graisse et un ton venus des jetons.',
  },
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

const button = defineSpec({
  id: 'button',
  layer: 'element',
  variants: [
    { id: 'primary', name: 'Primary', note: 'The main action, filled with the accent.', props: {} },
    {
      id: 'secondary',
      name: 'Secondary',
      note: 'An outlined action.',
      props: { variant: 'secondary' },
    },
    {
      id: 'ghost',
      name: 'Ghost',
      note: 'A quiet action with no outline.',
      props: { variant: 'ghost' },
    },
    {
      id: 'link',
      name: 'Link',
      note: 'Becomes a link when it has an address.',
      props: { href: '/design/components' },
    },
  ],
  states: {
    empty: 'n/a: a button always has a label',
    loading: 'The host app disables it and shows a spinner while the action runs.',
    error: 'The host app shows the error beside it; the button stays enabled to retry.',
    disabled: 'Rendered with the disabled attribute and a muted look.',
  },
  a11y: [
    'Native button or link element, so keyboard and screen readers work.',
    'Icons are hidden from readers; the label carries the meaning.',
  ],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'The action control, with an optional icon.',
    fr: 'Le contrôle d’action, avec une icône facultative.',
  },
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

const input = defineSpec({
  id: 'input',
  layer: 'element',
  variants: [
    { id: 'text', name: 'Text', note: 'A plain text field.', props: {} },
    {
      id: 'email',
      name: 'Email',
      note: 'Asks the keyboard for email input.',
      props: { type: 'email', name: 'email' },
    },
    { id: 'search', name: 'Search', note: 'A search field.', props: { type: 'search', name: 'q' } },
    {
      id: 'password',
      name: 'Password',
      note: 'Hides what is typed.',
      props: { type: 'password', name: 'password' },
    },
  ],
  states: {
    empty: 'Shows the placeholder.',
    loading: 'n/a: it has no data to load',
    error: 'The host app sets aria-invalid and links the message with aria-describedby.',
    disabled: 'The host app sets the disabled attribute and a muted look.',
  },
  a11y: [
    'Every field has a visible label wrapped around the input.',
    'Errors are linked with aria-describedby.',
  ],
  i18nKeys: [],
  demo: {},
  wiki: { en: 'A labelled form field.', fr: 'Un champ de formulaire avec son étiquette.' },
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

const image = defineSpec({
  id: 'image',
  layer: 'element',
  variants: [
    { id: 'cover', name: 'Cover', note: 'Fills the frame and crops.', props: {} },
    { id: 'contain', name: 'Contain', note: 'Shows the whole picture.', props: { fit: 'contain' } },
    { id: 'round', name: 'Rounded', note: 'Fully rounded corners.', props: { radius: 48 } },
  ],
  states: {
    empty: 'Shows a neutral placeholder picture.',
    loading: 'The host app shows a skeleton until the file loads.',
    error: 'The host app swaps in the placeholder when the file fails.',
    disabled: 'n/a: it is not interactive',
  },
  a11y: ['Alt text is always set; use empty alt only for decoration.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'A picture with alt text and a fit mode.',
    fr: 'Une image avec texte alternatif et mode d’ajustement.',
  },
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

const stack = defineSpec({
  id: 'stack',
  layer: 'element',
  variants: [
    { id: 'column', name: 'Column', note: 'Items flow top to bottom.', props: {} },
    { id: 'row', name: 'Row', note: 'Items flow left to right.', props: { direction: 'row' } },
    {
      id: 'wrap',
      name: 'Wrapping row',
      note: 'A row that wraps on narrow screens.',
      props: { direction: 'row', wrap: true },
    },
  ],
  states: {
    empty: 'Shows its minimum size so an empty container stays droppable.',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is not interactive',
  },
  a11y: ['Order in the markup is the reading order; never reorder with CSS alone.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'Lays children out in a line with even spacing.',
    fr: 'Dispose les enfants en ligne avec un espacement régulier.',
  },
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

const grid = defineSpec({
  id: 'grid',
  layer: 'element',
  variants: [
    { id: 'two', name: 'Two columns', note: 'Two equal columns.', props: {} },
    { id: 'three', name: 'Three columns', note: 'Three equal columns.', props: { columns: 3 } },
    { id: 'tight', name: 'Tight', note: 'Two columns with a small gap.', props: { gap: 4 } },
  ],
  states: {
    empty: 'Shows its minimum size so an empty container stays droppable.',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is not interactive',
  },
  a11y: ['Order in the markup is the reading order.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'Places children on an equal-width column grid.',
    fr: 'Place les enfants sur une grille de colonnes égales.',
  },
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

const icon = defineSpec({
  id: 'icon',
  layer: 'element',
  variants: [
    { id: 'accent', name: 'Accent', note: 'An accent coloured icon.', props: {} },
    { id: 'muted', name: 'Muted', note: 'A quiet icon.', props: { tone: 'mute' } },
    { id: 'large', name: 'Large', note: 'A big icon for empty states.', props: { size: 64 } },
  ],
  states: {
    empty: 'n/a: a shape always has a fixed size',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is decorative',
  },
  a11y: ['Decorative by default (no label); give it a label when it carries meaning.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'An inline SVG icon that follows the text colour.',
    fr: 'Une icône SVG en ligne qui suit la couleur du texte.',
  },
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

const SHAPE_TONES = ['fg', 'mute', 'acc', 'ok', 'warn'] as const;

const SIZE = z.number().int().min(8).max(400).describe('Size');
const TONE = z.enum(SHAPE_TONES);

const circle = defineSpec({
  id: 'circle',
  layer: 'element',
  variants: [
    { id: 'accent', name: 'Accent', note: 'The point: attention or presence.', props: {} },
    { id: 'ok', name: 'Ok', note: 'A green dot for success.', props: { tone: 'ok' } },
    { id: 'warn', name: 'Warn', note: 'An amber dot for caution.', props: { tone: 'warn' } },
  ],
  states: {
    empty: 'n/a: a shape always has a fixed size',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is decorative',
  },
  a11y: ['Marked presentation: it never carries meaning alone, pair it with text.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'The circle is the point: a status or a focus.',
    fr: 'Le cercle est le point : un état ou un focus.',
  },
  name: 'Circle',
  icon: 'square',
  category: 'Shapes',
  schema: z.object({ size: SIZE, tone: TONE }),
  defaults: { size: 48, tone: 'acc' },
  el: (p) => ({
    tag: 'div',
    attrs: { class: 'ap-shape ap-circle', role: 'presentation' },
    style: { width: p.size, height: p.size, borderRadius: '50%', background: tone(p.tone) },
  }),
});

const square = defineSpec({
  id: 'square',
  layer: 'element',
  variants: [
    { id: 'ok', name: 'Ok', note: 'The content block in the ok colour.', props: {} },
    { id: 'accent', name: 'Accent', note: 'A block in the accent colour.', props: { tone: 'acc' } },
    { id: 'muted', name: 'Muted', note: 'A quiet block.', props: { tone: 'mute' } },
  ],
  states: {
    empty: 'n/a: a shape always has a fixed size',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is decorative',
  },
  a11y: ['Marked presentation: it never carries meaning alone, pair it with text.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'The square is content: a block that holds something.',
    fr: 'Le carré est le contenu : un bloc qui contient quelque chose.',
  },
  name: 'Square',
  icon: 'square',
  category: 'Shapes',
  schema: z.object({ size: SIZE, tone: TONE }),
  defaults: { size: 48, tone: 'ok' },
  el: (p) => ({
    tag: 'div',
    attrs: { class: 'ap-shape ap-square', role: 'presentation' },
    style: { width: p.size, height: p.size, borderRadius: 8, background: tone(p.tone) },
  }),
});

const triangle = defineSpec({
  id: 'triangle',
  layer: 'element',
  variants: [
    { id: 'warn', name: 'Warn', note: 'The direction marker in the warn colour.', props: {} },
    {
      id: 'accent',
      name: 'Accent',
      note: 'A marker in the accent colour.',
      props: { tone: 'acc' },
    },
    { id: 'small', name: 'Small', note: 'A compact marker.', props: { size: 24 } },
  ],
  states: {
    empty: 'n/a: a shape always has a fixed size',
    loading: 'n/a: it has no data to load',
    error: 'n/a: it cannot fail',
    disabled: 'n/a: it is decorative',
  },
  a11y: ['Marked presentation: it never carries meaning alone, pair it with text.'],
  i18nKeys: [],
  demo: {},
  wiki: {
    en: 'The triangle is direction: where things go next.',
    fr: 'Le triangle est la direction : où vont les choses.',
  },
  name: 'Triangle',
  icon: 'square',
  category: 'Shapes',
  schema: z.object({ size: SIZE, tone: TONE }),
  defaults: { size: 48, tone: 'warn' },
  el: (p) => ({
    tag: 'div',
    attrs: { class: 'ap-shape ap-triangle', role: 'presentation' },
    style: {
      width: p.size,
      height: p.size,
      background: tone(p.tone),
      clipPath: 'polygon(50% 6%, 96% 92%, 4% 92%)',
    },
  }),
});

export const BUILTIN_SPECS = [
  box,
  text,
  button,
  input,
  image,
  stack,
  grid,
  icon,
  circle,
  square,
  triangle,
];
