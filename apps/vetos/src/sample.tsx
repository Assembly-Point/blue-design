/**
 * sample.tsx: a stand-in set of variants for the Vetos gallery, used only until real ones exist.
 *
 * Where it lives: apps/vetos/src, read by App.tsx when no package has exported variants yet.
 * Problem: an empty gallery looks broken, and the smoke test needs something to decide on.
 * What it does: builds SAMPLE_VARIANTS, a short list of fake but realistic button variants that the
 * gallery renders like real ones.
 * Gotcha: once any package exports variants, this list is ignored. Do not use it for real decisions.
 */
import type { RegisteredVariant } from '@apds/variants';

/**
 * Shown only while no package exports variants yet, so the gallery is never an empty page
 * and the smoke test has something to decide on.
 */
const sample = (id: string, name: string, radius: string, note: string): RegisteredVariant => ({
  id,
  name,
  note,
  component: 'Sample button',
  layer: 'sample',
  key: `Sample button/${id}`,
  render: ({ lang }) => (
    <button
      type="button"
      style={{
        background: 'var(--ap-accent-solid)',
        color: 'var(--ap-accent-text)',
        border: 0,
        padding: '0.6em 1.2em',
        borderRadius: radius,
        font: 'inherit',
      }}
    >
      {lang === 'fr' ? 'Enregistrer' : 'Save'}
    </button>
  ),
});

export const SAMPLE_VARIANTS: RegisteredVariant[] = [
  sample('square', 'Square', '2px', 'Sharp corners.'),
  sample('rounded', 'Rounded', 'var(--ap-radius-md)', 'The radius of the active skin.'),
  sample('pill', 'Pill', '999px', 'Fully round ends.'),
];
