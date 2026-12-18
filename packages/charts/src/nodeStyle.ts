/**
 * nodeStyle.ts: colours for pins, wires and status badges of the node editor.
 *
 * Where it lives: packages/charts, read by NodeEditor.tsx.
 * Problem: every pin and wire looked the same grey, so people could not see what a wire carries.
 * What it does: maps a data type to a chart token (the same type always gets the same colour).
 * Only --ap-* tokens: no hex here, so every skin and both themes follow. Run status colours live
 * in nodeStatus.ts.
 * Gotcha: two types can hash to one colour; the pin shape and the legend still tell them apart.
 */
import type { ChartsMsgKey } from './catalog';
import type { TypeRefusal } from './graphModel';

const TYPE_LABEL_KEY: Record<string, ChartsMsgKey> = {
  text: 'Charts.NodeEditor.Type.Text',
  number: 'Charts.NodeEditor.Type.Number',
  audio: 'Charts.NodeEditor.Type.Audio',
  image: 'Charts.NodeEditor.Type.Image',
  list: 'Charts.NodeEditor.Type.List',
  files: 'Charts.NodeEditor.Type.Files',
  any: 'Charts.NodeEditor.Type.Any',
};
/** Translatable name of a data type; an unknown type shows its own id. */
export const typeName = (type: string, t: (key: ChartsMsgKey) => string): string => {
  const key = TYPE_LABEL_KEY[type];
  return key ? t(key) : type;
};
/** The refused-wire reason in the reader's language, e.g. "texte ne peut pas se connecter à fichiers". */
export function refusalText(
  p: TypeRefusal,
  t: (key: ChartsMsgKey, vars?: Record<string, string>) => string,
): string {
  const name = (type: string) => typeName(type, (k) => t(k));
  return t('Charts.NodeEditor.Error.TypeNames', { from: name(p.from), to: name(p.to) });
}

const TYPE_TOKENS = [
  '--ap-chart-1',
  '--ap-chart-2',
  '--ap-chart-3',
  '--ap-chart-4',
  '--ap-chart-5',
  '--ap-chart-6',
  '--ap-chart-7',
  '--ap-chart-8',
] as const;

const hash = (type: string) => {
  let h = 0;
  for (const ch of type) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
};

/** Colour of a pin or wire for its data type. 'any' is neutral and matches everything. */
export function typeColor(type: string): string {
  if (type === 'any') return 'var(--ap-text-muted)';
  return `var(${TYPE_TOKENS[hash(type) % TYPE_TOKENS.length]})`;
}

/**
 * Shape of a pin for its data type. Colour alone is not enough (colour-blind users, greyscale
 * prints), so every type also gets a shape. The common types have fixed shapes; others get one by hash.
 */
export type PinShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'hexagon' | 'pentagon';
const FIXED_SHAPES: Record<string, PinShape> = {
  text: 'circle',
  number: 'square',
  audio: 'triangle',
  image: 'diamond',
  list: 'hexagon',
  files: 'pentagon',
};
const SHAPES: PinShape[] = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'pentagon'];
export function typeShape(type: string): PinShape {
  return FIXED_SHAPES[type] ?? SHAPES[hash(type) % SHAPES.length] ?? 'circle';
}

const SIDES: Record<PinShape, number> = {
  circle: 0,
  square: 4,
  triangle: 3,
  diamond: 4,
  hexagon: 6,
  pentagon: 5,
};
/** SVG path of a pin shape centred on (cx, cy) with radius r. Circles are drawn as two arcs. */
export function pinShapePath(shape: PinShape, cx: number, cy: number, r: number): string {
  const n = SIDES[shape];
  if (n === 0) return `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
  // Square sits flat on its sides (start at 45 degrees), the others point up.
  const start = shape === 'square' ? -Math.PI / 4 : -Math.PI / 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = start + (i * 2 * Math.PI) / n;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join('L')}Z`;
}
