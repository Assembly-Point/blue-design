/**
 * LandingHero.tsx: the top of the front page, the product name, tagline, the meta line and two actions.
 *
 * Where it lives: apps/site/src, rendered first by Landing.tsx.
 * Problem: the front door must read as a real product site for Bleuet, not a list of widgets.
 * What it does: eyebrow with the farm, the name, the tagline, the lead, the FARM.meta line (the joke that the
 * tool is built with the system it presents), a primary action into the tool and a secondary one into the
 * design system, then a row of true numbers worked out from the farm data.
 * Gotcha: the berries are decoration only (aria-hidden). Their blue is fixed on purpose, a blueberry stays blue in
 * every skin; only the leaf follows the accent token.
 */
import { useLocale } from '@blue-design/i18n';
import { Link } from '@tanstack/react-router';
import { Boxes, Sprout } from 'lucide-react';
import { useLandingT } from './catalog.landing';
import { FARM, FIELDS, L, type Lang, PIES, VARIETIES } from './farm/domain';

const LINK =
  'inline-flex min-h-11 items-center gap-2 rounded-blue-design border px-4 text-sm font-semibold no-underline';

/** A cluster of berries drawn with the accent token: a calyx star on each, a waxy highlight on top. */
function Berries() {
  const berries = [
    { x: 74, y: 70, r: 34 },
    { x: 142, y: 92, r: 38 },
    { x: 104, y: 148, r: 40 },
    { x: 176, y: 160, r: 30 },
    { x: 46, y: 140, r: 28 },
  ];
  return (
    <svg
      viewBox="0 0 220 200"
      className="w-full max-w-[18rem]"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="berry-skin" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#8f9bff" />
          <stop offset="100%" stopColor="#3b45b8" />
        </radialGradient>
      </defs>
      <path
        d="M110 8c10 12 26 18 44 18-8 14-24 22-44 20-20 2-36-6-44-20 18 0 34-6 44-18z"
        fill="var(--ap-accent)"
        opacity="0.6"
      />
      {berries.map((b) => (
        <g key={`${b.x}-${b.y}`}>
          <circle cx={b.x} cy={b.y} r={b.r} fill="url(#berry-skin)" />
          <circle
            cx={b.x - b.r * 0.35}
            cy={b.y - b.r * 0.4}
            r={b.r * 0.2}
            fill="white"
            opacity="0.28"
          />
          <path
            d={`M${b.x} ${b.y - b.r * 0.1}l${b.r * 0.12} ${b.r * 0.16}-${b.r * 0.24} 0z`}
            fill="black"
            opacity="0.35"
          />
        </g>
      ))}
    </svg>
  );
}

export function LandingHero() {
  const t = useLandingT();
  const { locale } = useLocale();
  const lang: Lang = locale === 'en' ? 'en' : 'fr';
  const facts = [
    { n: FARM.hectares, label: t('Site.Landing.Facts.Hectares') },
    { n: FIELDS.length, label: t('Site.Landing.Facts.Fields') },
    { n: VARIETIES.length, label: t('Site.Landing.Facts.Varieties') },
    { n: PIES.length, label: t('Site.Landing.Facts.Pies') },
  ];
  return (
    <section className="grid items-center gap-8 pb-10 pt-2 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <p className="m-0 mb-3 text-sm font-medium text-acc">
          {t('Site.Landing.Eyebrow', { farm: FARM.name, town: FARM.town, year: FARM.founded })}
        </p>
        <h1 className="m-0 text-[clamp(2.75rem,8vw,5rem)] font-bold leading-none tracking-tight">
          {t('Site.Landing.Title')}
        </h1>
        <p className="m-0 mt-3 max-w-[40rem] text-[clamp(1.25rem,3vw,1.75rem)] font-semibold tracking-tight">
          {t('Site.Landing.Tagline')}
        </p>
        <p className="m-0 mt-4 max-w-[40rem] text-[1.0625rem] text-mute">
          {t('Site.Landing.Lead')}
        </p>
        <p className="m-0 mt-3 max-w-[40rem] border-l-2 border-acc pl-3 text-sm text-mute">
          {L(FARM.meta, lang)}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/demo"
            className={`${LINK} border-transparent bg-acc-solid text-acc-fg hover:bg-acc-solid/85 active:bg-acc-solid/70`}
          >
            <Sprout className="size-4" aria-hidden />
            {t('Site.Landing.Open.Action')}
          </Link>
          <Link
            to="/components"
            className={`${LINK} border-line bg-bg text-fg hover:border-acc hover:bg-acc/10 hover:text-acc`}
          >
            <Boxes className="size-4" aria-hidden />
            {t('Site.Landing.System.Action')}
          </Link>
        </div>
        <dl
          aria-label={t('Site.Landing.Facts.Label')}
          className="m-0 mt-8 grid grid-cols-2 gap-x-8 gap-y-3 sm:flex sm:flex-wrap"
        >
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="text-sm text-mute">{f.label}</dt>
              <dd className="m-0 text-2xl font-bold tabular-nums">{f.n}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="hidden justify-self-center md:block">
        <Berries />
      </div>
    </section>
  );
}
