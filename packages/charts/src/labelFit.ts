/**
 * labelFit.ts: keeps axis labels readable: none cut off at the edge, none drawn over its neighbour.
 *
 * Context: SVG text does not wrap and is cropped at the edge of the svg, so each chart must place its own labels.
 * What it implements: labelWidth (an estimate at the 11px size of .apc-svg text), wrapLabel (words onto lines
 * that fit a width) and keepInside (the centre of a label moved just enough to stay within the chart).
 * Gotcha: the width is an estimate on the wide side, so it needs no DOM and gives the same result in tests.
 */

/** Average width of one character of 11px chart text, rounded up for wide fonts such as Lexend. */
const CHAR_PX = 6.6;
/** Distance between two lines of a wrapped axis label. */
export const LABEL_LINE_PX = 13;

export const labelWidth = (text: string): number => text.length * CHAR_PX;

/** Splits `text` at spaces so that each line fits `width`. A single word longer than that stays whole. */
export function wrapLabel(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && labelWidth(`${last} ${word}`) <= width) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else lines.push(word);
  }
  return lines;
}

/** The centre for a label wanted at `at`, so that all of it stays between 0 and `width`. */
export function keepInside(at: number, text: string, width: number): number {
  const half = labelWidth(text) / 2;
  return Math.max(half, Math.min(width - half, at));
}
