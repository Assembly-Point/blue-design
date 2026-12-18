/**
 * nodeStyle.ts: colours for pins, wires and status badges of the node editor.
 *
 * Where it lives: packages/charts, read by NodeEditor.tsx.
 * Problem: every pin and wire looked the same grey, so people could not see what a wire carries.
 * What it does: maps a data type to a chart token (the same type always gets the same colour).
 * Only --ap-* tokens: no hex here, so every skin and both themes follow. Run status colours live
 * in nodeStatus.ts.
 * Gotcha: two types can hash to one colour; the pin label still tells them apart.
 */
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

/** Colour of a pin or wire for its data type. 'any' is neutral and matches everything. */
export function typeColor(type: string): string {
  if (type === 'any') return 'var(--ap-text-muted)';
  let h = 0;
  for (const ch of type) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `var(${TYPE_TOKENS[h % TYPE_TOKENS.length]})`;
}
