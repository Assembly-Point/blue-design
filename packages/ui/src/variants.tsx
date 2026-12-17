/**
 * variants.tsx: the variant list for the Spinner, read by the design wiki.
 *
 * Where it lives: packages/ui. APDS shows every variant of every component on the wiki
 * (each component ships several) so the team can compare them and veto the ones they
 * dislike. This file turns the spinner kinds into that list.
 *
 * What it gives you: `variants` holds one entry per spinner kind, built from SPINNER_KINDS
 * in Spinner.tsx: an id, the component name, a display name and note, and a render function
 * that draws the spinner at 64 px. Adding a kind to SPINNER_KINDS adds it here too.
 *
 * Worth knowing: nothing in the apps imports this file at runtime. It exists for the
 * wiki and the Vetos page only.
 */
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
