/**
 * variants.ts: the share-card designs (poster, panel, centred...) the wiki shows and the Vetos page reviews.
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
import { type CardTokens, darkSkin, renderCentered, renderPanel, renderPoster } from './card.js';

export interface VariantMeta {
  id: string;
  /** React preview of the card, for the wiki and the Vetos page. */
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
const CenteredPreview = (p: CardTokens) => Preview(renderCentered, p);
const PanelPreview = (p: CardTokens) => Preview(renderPanel, p);

export const variants: VariantMeta[] = [
  {
    id: 'poster',
    name: 'Poster',
    note: 'Left aligned, big title, accent rail, large icon. Best for short titles.',
    render: renderPoster,
    component: PosterPreview,
  },
  {
    id: 'centered',
    name: 'Centered',
    note: 'Icon on top, centred title. Reads well when cropped to a square in chat apps.',
    render: renderCentered,
    component: CenteredPreview,
  },
  {
    id: 'panel',
    name: 'Panel',
    note: 'Rounded panel with icon chip. Best for long titles and subtitles.',
    render: renderPanel,
    component: PanelPreview,
  },
];

export const defaultVariantId = 'poster';
export { darkSkin };
