/**
 * eyeDropper.ts: the browser's screen eyedropper, behind a feature check.
 *
 * Where it lives: packages/ui, used by ColorPicker. The EyeDropper API is Chromium only, so the
 * picker shows its button only when eyeDropperAvailable() is true.
 * Gotcha: Escape inside the eyedropper rejects the promise; that is a cancel, so it returns null.
 */
import { normaliseHex } from './colorMaths';

interface EyeDropperLike {
  open(): Promise<{ sRGBHex: string }>;
}
type EyeDropperConstructor = new () => EyeDropperLike;

function eyeDropperConstructor(): EyeDropperConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
}

export function eyeDropperAvailable(): boolean {
  return eyeDropperConstructor() !== undefined;
}

/** Asks the user to pick a pixel on screen. Returns "#rrggbb", or null when cancelled or unsupported. */
export async function pickScreenColour(): Promise<string | null> {
  const Picker = eyeDropperConstructor();
  if (!Picker) return null;
  try {
    const { sRGBHex } = await new Picker().open();
    return normaliseHex(sRGBHex);
  } catch {
    return null;
  }
}
