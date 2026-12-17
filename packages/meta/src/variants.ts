/**
 * variants.ts: the share-card designs (poster) the wiki shows.
 *
 * Where it lives: packages/meta, next to card.ts. Each variant is one way of laying out the 1200 x 630 card.
 * The wiki previews them as React components, and route.ts uses the default one when a page does not choose.
 *
 * What it gives you: `variants` lists each card design with an id, a name, a React preview component and the
 * render function that makes the SVG. defaultVariantId is 'poster', the card used when nothing else is set.
 * darkSkin is re-exported for the previews.
 *
 * Worth knowing: a new layout is a new entry here, so it shows up in the wiki and can be vetoed like any other
 * variant. Keep the text short and inside the card's margins.
 */
import { createElement, type ReactElement } from 'react';
import { type CardTokens, darkSkin, renderPoster } from './card.js';

export interface VariantMeta {
  id: string;
  /** React preview of the card, for the wiki. */
  component: (props: CardTokens) => ReactElement;
  name: string;
  note: string;
  render: (tokens: CardTokens) => string;
}

function Preview(render: (t: CardTokens) => string, props: CardTokens): ReactElement {
  return createElement('img', {
    alt: props.title,
    style: { aspectRatio: '1200 / 630', width: '100%' },
    src: `data:image/svg+xml;utf8,${encodeURIComponent(render(props))}`,
  });
}
const PosterPreview = (p: CardTokens) => Preview(renderPoster, p);

export const variants: VariantMeta[] = [
  {
    id: 'poster',
    name: 'Poster',
    note: 'Left aligned, big title, accent rail, large icon. Best for short titles.',
    render: renderPoster,
    component: PosterPreview,
  },
];

export const defaultVariantId = 'poster';
export { darkSkin };
