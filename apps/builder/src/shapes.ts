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
