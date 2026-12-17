/**
 * buttonFit.ts: how far a button label may shrink so it fits the button's fixed width.
 *
 * Where it lives: packages/ui. Button.tsx uses it through buttonLabel.ts, so every button in
 * every app keeps its size when its label changes ("Copy for AI" becoming "Copied").
 *
 * What it gives you: fitScale(textWidth, availableWidth) returns the font scale (1 = unchanged)
 * that fits the text, and never goes below MIN_LABEL_SCALE. Below that floor the text is cut
 * with an ellipsis instead, so the text gets smaller only as far as it stays readable.
 *
 * Worth knowing: pure arithmetic on measured widths, so it can be tested without a browser.
 */

/** Smallest font scale a button label may shrink to before it is truncated instead. */
export const MIN_LABEL_SCALE = 0.75;

/** Font scale (1 = unchanged) that fits textWidth into availableWidth, never below minScale. */
export function fitScale(
  textWidth: number,
  availableWidth: number,
  minScale: number = MIN_LABEL_SCALE,
): number {
  if (textWidth <= 0 || availableWidth >= textWidth) return 1;
  // Rounded down to 1% so the scaled text never overflows by a fraction of a pixel.
  const ratio = Math.floor((Math.max(0, availableWidth) / textWidth) * 100) / 100;
  return Math.max(minScale, ratio);
}
