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
        background: 'var(--ap-acc, #2f81f7)',
        color: 'var(--ap-acc-fg, #fff)',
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
  sample('rounded', 'Rounded', 'var(--ap-radius, 10px)', 'The radius of the active skin.'),
  sample('pill', 'Pill', '999px', 'Fully round ends.'),
];
