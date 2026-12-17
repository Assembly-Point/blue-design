/**
 * variants.tsx: the label preview's design options for the gallery.
 *
 * Context: the team compares the print looks in the gallery. Each option is a real LabelPreview with
 * sample text, so the gallery shows the label at its true printed size.
 * What it implements: two VariantMeta entries, a 50 x 30 mm shelf label and a 62 x 29 mm item label.
 * Gotcha: the sample text is placeholder text ("Shelf A"), never real content.
 */
import type { VariantMeta } from '../kit';
import { LabelPreview } from './LabelPreview';

export const printVariants: VariantMeta[] = [
  {
    id: 'print-label-shelf',
    component: 'LabelPreview',
    name: 'Shelf 50 x 30',
    note: 'Two lines at the printed size, with the Print button.',
    render: () => (
      <LabelPreview
        widthMm={50}
        heightMm={30}
        lines={['Shelf A', 'Bin 12']}
        onPrint={() => undefined}
      />
    ),
  },
  {
    id: 'print-label-empty',
    component: 'LabelPreview',
    name: 'Empty',
    note: 'No text yet: the empty state, Print off.',
    render: () => <LabelPreview widthMm={62} heightMm={29} lines={[]} />,
  },
];
