/**
 * DocSection.tsx: one documented component, laid out as its description on the left and a live example on the right.
 *
 * Where it lives: apps/site/src/gallery, used by the Components page and by the Elements catalogue.
 * Problem: the site must show every component of the design system AND let it explain itself; the two halves
 * belong side by side so a reader sees what it is for and the proof at once.
 * What it does: an anchored <section> (id = lowercase-hyphen name, so lens links land on it), a left column
 * with what it is, when to use it and the facts (props, variants, states), a right column with the live
 * example inside a <Ds> frame, and a link to the sample screen that uses it ("Used in: <screen>").
 * Gotcha: the section id comes from slugOf(name); aliases get invisible anchors so older lens names still land.
 */
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePagesT } from '../catalog.pages';
import { DEMO_PAGES } from '../demoPages';
import { slugOf } from '../farm/lensScan';
import { Ds } from '../farm/xray';
import { useSiteT } from '../i18n';
import { navText } from '../navItems.i18n';
import { useLang } from '../useLang';
import { LazyMount } from './LazyMount';

interface DocSectionProps {
  name: string;
  aliases?: readonly string[];
  /** The package or the layer the component comes from. */
  origin: string;
  what: string;
  /** When to use it, and when not to. */
  use?: string;
  /** A short caption of the sample data in the live example. */
  where: string;
  /** Route to the sample screen that uses it, under /design. */
  appHref: string;
  /** Facts under the description: props, variants, states. */
  facts?: ReactNode;
  demoMinRem?: number;
  /** Stack the demo under the description so wide components get the full width. */
  wide?: boolean;
  children: ReactNode;
}

/** Sample screens that are not in the side menu list, by route, with their title key. */
const OTHER_SCREENS = {
  '/particles': 'Site.Page.Particles.Title',
  '/audio': 'Site.Page.Audio.Title',
  '/audio/microphone': 'Site.Page.Microphone.Title',
  '/status': 'Site.Page.Status.Title',
  '/automations': 'Site.Palette.Automations.Title',
} as const;

/** The design-oriented name of the screen at `href`, or empty when it has none. */
function useScreenName(href: string): string {
  const site = useSiteT();
  const lang = useLang();
  if (href === '/') return navText(lang, 'Nav.Home.Label');
  const page = DEMO_PAGES.find((p) => p.to === href);
  if (page) return navText(lang, page.key);
  const key = OTHER_SCREENS[href as keyof typeof OTHER_SCREENS];
  return key ? site(key) : '';
}

export function DocSection({
  name,
  aliases,
  origin,
  what,
  use,
  where,
  appHref,
  facts,
  demoMinRem,
  wide = false,
  children,
}: DocSectionProps) {
  const t = usePagesT();
  const id = slugOf(name);
  const screen = useScreenName(appHref);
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
        {use ? (
          <p className="m-0 mb-3 text-sm">
            <span className="font-medium">{t('Site.Gallery.Section.Use.Title')}</span>
            {' · '}
            {use}
          </p>
        ) : null}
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
            {screen
              ? t('Site.Gallery.Section.UsedIn.Label', { screen })
              : t('Site.Gallery.Section.SeeInApp.Action')}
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
