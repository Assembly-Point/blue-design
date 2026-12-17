import type { ReactNode } from 'react';
import { SPINNER_KINDS, Spinner } from './Spinner';

type VariantMeta = {
  id: string;
  component: string;
  name: string;
  note: string;
  render: () => ReactNode;
};

export const variants: VariantMeta[] = SPINNER_KINDS.map((k) => ({
  id: `spinner-${k.id}`,
  component: 'Spinner',
  name: k.name,
  note: k.note,
  render: () => <Spinner kind={k.id} size={64} />,
}));
