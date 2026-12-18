/**
 * DocSection.tsx: one documented component, laid out as "what it is" on the left and "it running in Bleuet" on the right.
 *
 * Where it lives: apps/site/src/gallery, used by the Components page and by the Elements catalogue.
 * Problem: the site must display every component of the design system AND show it in action; the two halves
 * belong side by side so a reader sees the description and the proof at once.
 * What it does: an anchored <section> (id = lowercase-hyphen name, so lens links land on it), a left column
 * with the words and facts, a right column with the live demo inside a <Ds> frame, and a link to the app page.
 * Gotcha: the section id comes from slugOf(name); aliases get invisible anchors so older lens names still land.
 */
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePagesT } from '../catalog.pages';
import { slugOf } from '../farm/lensScan';
import { Ds } from '../farm/xray';
import { LazyMount } from './LazyMount';

interface DocSectionProps {
  name: string;
  aliases?: readonly string[];
  /** The package or the layer the component comes from. */
  origin: string;
  what: string;
  /** One line about the component at work in the tool. */
  where: string;
  /** Route to the page where it works for real, under /design. */
  appHref: string;
  /** Facts under the description: props, variants, states. */
  facts?: ReactNode;
  demoMinRem?: number;
  /** Stack the demo under the description so wide components get the full width. */
  wide?: boolean;
  children: ReactNode;
}

export function DocSection({
  name,
  aliases,
  origin,
  what,
  where,
  appHref,
  facts,
  demoMinRem,
  wide = false,
  children,
}: DocSectionProps) {
  const t = usePagesT();
  const id = slugOf(name);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`ds-doc grid min-w-0 gap-5 border-t border-line pt-6 ${wide ? '' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'}`}
    >
      <div className="min-w-0">
        {aliases?.map((a) => (
          <span key={a} id={slugOf(a)} aria-hidden="true" className="ds-doc" />
        ))}
        <h3 id={`${id}-title`} className="m-0 text-lg font-semibold">
          {name}
        </h3>
        <p className="m-0 mb-2 text-xs text-mute">
          <code>{origin}</code>
        </p>
        <p className="m-0 mb-3">{what}</p>
        {facts}
      </div>
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="m-0 text-sm text-mute">
            <span className="font-medium text-fg">{t('Site.Gallery.Section.InApp.Title')}</span>
            {' · '}
            {where}
          </p>
          <a
            className="inline-flex items-center gap-1.5 text-sm text-acc underline"
            href={`/design${appHref}`}
          >
            <ExternalLink className="size-4" aria-hidden />
            {t('Site.Gallery.Section.SeeInApp.Action')}
          </a>
        </div>
        <Ds name={name}>
          <div className="min-w-0 rounded-blue-design border border-line bg-panel p-4">
            <LazyMount
              label={t('Site.Gallery.Section.Loading.Label', { name })}
              minRem={demoMinRem}
            >
              {children}
            </LazyMount>
          </div>
        </Ds>
      </div>
    </section>
  );
}
