/**
 * shapes.ts: the three geometric elements of the APDS visual language: circle, square, triangle.
 *
 * Where it lives: apps/builder/src, registered by elements.ts (SHAPES is exported for the palette).
 * Problem: APDS builds every page from a few shapes, each with its own meaning: the circle is the
 * point, the square is content, the triangle is direction. Designers need them as ready blocks.
 * What it does: defines each shape as a ComponentDef with a Zod schema for its tone (fg, mute,
 * acc, ok, warn) and size, and the matching HTML and React output. Colours come from the CSS
 * variables set in tokens.ts, so a shape follows the skin and the light or dark theme.
 * Gotcha: never hard-code a colour here. Use tone(), or the shape ignores the theme.
 */
import { z } from 'zod';
import { type ComponentDef, defineElement } from './registry';

/** Geometric elements: circle (the point), square (content), triangle (direction). */
const TONES = ['fg', 'mute', 'acc', 'ok', 'warn'] as const;
const tone = (t: string) => `var(--ap-${t},#888)`;

const SIZE = z.number().int().min(8).max(400).describe('Size');
const TONE = z.enum(TONES);

const circle = defineElement({
  id: 'circle',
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

const square = defineElement({
  id: 'square',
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

const triangle = defineElement({
  id: 'triangle',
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

export const SHAPES: ComponentDef[] = [circle, square, triangle];
