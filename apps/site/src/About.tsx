/**
 * About.tsx: the "About" section of the wiki, with the index, the credits and the brand mark download.
 *
 * Where it lives: apps/site/src, the /about routes (about index, credits, brand) in router.tsx.
 * Problem: people want to know who made Blue Design, which open-source libraries it stands on, and how to
 * use the logo correctly, all in one place that they can find from the footer.
 * What it does: AboutIndex lists the sub-pages, Credits lists the libraries as proper nouns (kept
 * as written in every language), and BRAND_MARK_PATH points at the logo shipped in public/brand so
 * the download works without the app running.
 * Gotcha: the library names are not translated, on purpose. Translate the words around them only.
 */
import { Button, cn, Switch } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Award, Download, FileText, Info, Palette } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { renderSvgToPng, saveBlob } from './brandPng';
import { useAboutT } from './catalog.about';
import { useVersion } from './data';
import { CREW, DOGFOOD } from './farm/domain';
import { useSiteT } from './i18n';
import { LicensesList } from './LicensesList';
import { DEV_TAPS, setDevMode, useLabs } from './labs';
import { useLabsT } from './labs.i18n';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);

export function AboutIndex() {
  const t = useSiteT();
  const ta = useAboutT();
  const tl = useLabsT();
  const labs = useLabs();
  const version = useVersion();
  const [taps, setTaps] = useState(0);
  const onVersionTap = () => {
    const next = taps + 1;
    if (next >= DEV_TAPS) {
      setDevMode(true);
      setTaps(0);
    } else {
      setTaps(next);
    }
  };
  const sections = [
    {
      to: '/about/credits',
      label: t('Site.About.Card.Credits.Title'),
      text: t('Site.About.Card.Credits.Description'),
      Icon: Award,
    },
    {
      to: '/about/brand',
      label: t('Site.About.Card.Brand.Title'),
      text: t('Site.About.Card.Brand.Description'),
      Icon: Palette,
    },
    {
      to: '/about/licenses',
      label: t('Site.About.Card.Licenses.Title'),
      text: t('Site.About.Card.Licenses.Description'),
      Icon: FileText,
    },
  ];
  return (
    <>
      <H1>{t('Site.About.Title')}</H1>
      <Lead>{t('Site.About.Description')}</Lead>
      <div className="mb-9 grid max-w-[60rem] gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 mt-0 text-xl font-semibold">{ta('Site.About.Story.Title')}</h2>
          <p className="m-0 text-mute">{ta('Site.About.Story.Text')}</p>
        </section>
        <section>
          <h2 className="mb-2 mt-0 text-xl font-semibold">{ta('Site.About.Product.Title')}</h2>
          <p className="m-0 text-mute">{ta('Site.About.Product.Text')}</p>
        </section>
      </div>
      <section className="mb-9" aria-labelledby="about-team">
        <h2 id="about-team" className="mb-1 mt-0 text-xl font-semibold">
          {ta('Site.About.Team.Title')}
        </h2>
        <p className="m-0 mb-4 text-mute">{ta('Site.About.Team.Text')}</p>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3.5 p-0">
          {CREW.map((name) => (
            <li
              key={name}
              className="flex items-start gap-3 rounded-blue-design border border-line bg-panel p-4"
            >
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-acc/15 font-semibold text-acc"
                aria-hidden
              >
                {name.charAt(0)}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-semibold">{name}</span>
                <span className="text-sm text-mute">{ta(`Site.About.Team.${name}.Role`)}</span>
                {name === DOGFOOD.dog && (
                  <span className="mt-1 text-sm text-mute">
                    {ta('Site.About.Team.Biscuit.Note')}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
        {sections.map(({ to, label, text, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col gap-2 rounded-blue-design border border-line bg-panel p-[18px] text-fg no-underline hover:border-acc"
          >
            <Icon className="size-5 text-acc" aria-hidden />
            <span className="font-semibold">{label}</span>
            <span className="text-sm text-mute">{text}</span>
          </Link>
        ))}
      </div>
      <p className="mt-7 font-mono text-sm text-mute">
        <button
          type="button"
          onClick={onVersionTap}
          className="cursor-default border-0 bg-transparent p-0 font-mono text-mute"
        >
          {version.data ? `${version.data.sha} · ${version.data.built}` : '…'}
        </button>
      </p>
      <section className="mt-4 flex max-w-[48rem] flex-col gap-3 rounded-blue-design border border-line bg-panel p-4">
        <div className="flex items-center gap-4">
          <span className="mr-auto font-semibold">{tl('labs.dev.toggle')}</span>
          <Switch
            label={tl('labs.dev.toggle')}
            checked={labs.devMode}
            onChange={(on) => setDevMode(on)}
          />
        </div>
        {labs.devMode && (
          <Link to="/about/developer" className="text-acc">
            {tl('labs.dev.open')}
          </Link>
        )}
      </section>
    </>
  );
}

/** Library names are proper nouns: they stay as written in every language. */
const BUILT_WITH = [
  'React, Vite and Tailwind CSS',
  'TanStack Router and TanStack Query',
  'Hono on Cloudflare Workers, with Zod and Scalar',
  'Lexend, self-hosted through @fontsource-variable/lexend',
  'Lucide icons',
];

export function Credits() {
  const t = useSiteT();
  const ta = useAboutT();
  return (
    <>
      <H1>{t('Site.About.Credits.Title')}</H1>
      <Lead>{t('Site.About.Credits.Description')}</Lead>
      <section className="mb-7">
        <h2 className="mb-2 text-xl font-semibold">{ta('Site.About.Credits.Farm.Title')}</h2>
        <ul className="m-0 pl-5">
          {CREW.map((name) => (
            <li key={name} className="mb-1.5">
              {name}
              <span className="text-mute"> · {ta(`Site.About.Team.${name}.Role`)}</span>
            </li>
          ))}
        </ul>
        <p className="mb-0 mt-3 max-w-[48rem] text-mute">{ta('Site.About.Credits.Farm.Thanks')}</p>
      </section>
      <section className="mb-7">
        <h2 className="mb-2 text-xl font-semibold">{t('Site.About.Credits.Design.Title')}</h2>
        <ul className="m-0 pl-5">
          <li className="mb-1.5">{/* i18n-ignore: personal name */}Alexandre D. Roberge</li>
        </ul>
      </section>
      <section className="mb-7">
        <h2 className="mb-2 text-xl font-semibold">{t('Site.About.Credits.Built.Title')}</h2>
        <ul className="m-0 pl-5">
          {BUILT_WITH.map((item) => (
            <li key={item} className="mb-1.5">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** The mark ships as a static file in public/brand, so the download works without the app. */
export const BRAND_MARK_FILE = 'brand/blue-design-mark.svg';

export function Brand() {
  const t = useSiteT();
  const [pngFailed, setPngFailed] = useState(false);
  const downloadPng = async () => {
    try {
      const blob = await renderSvgToPng(`${import.meta.env.BASE_URL}${BRAND_MARK_FILE}`);
      saveBlob(blob, 'blue-design-mark.png');
      setPngFailed(false);
    } catch {
      setPngFailed(true);
    }
  };
  const swatches = [
    { label: t('Site.About.Brand.Swatch.Accent.Label'), cls: 'bg-acc' },
    { label: t('Site.About.Brand.Swatch.Success.Label'), cls: 'bg-ok' },
    { label: t('Site.About.Brand.Swatch.Warning.Label'), cls: 'bg-warn' },
    { label: t('Site.About.Brand.Swatch.Danger.Label'), cls: 'bg-bad' },
    { label: t('Site.About.Brand.Swatch.Panel.Label'), cls: 'bg-panel border border-line' },
  ];
  return (
    <>
      <H1>{t('Site.About.Brand.Title')}</H1>
      <Lead>{t('Site.About.Brand.Description')}</Lead>
      <section className="mb-7 flex flex-wrap items-center gap-4 rounded-blue-design border border-line bg-panel p-5">
        <span className="block size-16 rounded-full bg-acc" aria-hidden />
        <div className="mr-auto">
          <p className="m-0 text-lg font-semibold">{t('Site.About.Brand.Name')}</p>
          <p className="m-0 text-sm text-mute">{t('Site.About.Brand.Subtitle')}</p>
        </div>
        <a
          href={`${import.meta.env.BASE_URL}${BRAND_MARK_FILE}`}
          download="blue-design-mark.svg"
          className="inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line px-3.5 text-sm font-semibold text-acc hover:border-acc"
        >
          <Download className="size-4" aria-hidden />
          {t('Site.About.Brand.Download.Action')}
        </a>
        <button
          type="button"
          onClick={downloadPng}
          className="inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line px-3.5 text-sm font-semibold text-acc hover:border-acc"
        >
          <Download className="size-4" aria-hidden />
          {t('Site.About.Brand.Download.Png')}
        </button>
        {pngFailed ? (
          <p role="alert" className="m-0 w-full text-sm text-bad">
            {t('Site.About.Brand.Download.PngError')}
          </p>
        ) : null}
      </section>
      <h2 className="mb-2 text-xl font-semibold">{t('Site.About.Brand.Colours.Title')}</h2>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {swatches.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span className={cn('block size-8 rounded-blue-design-sm', s.cls)} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Licenses() {
  const t = useSiteT();
  return (
    <>
      <H1>{t('Site.About.Licenses.Title')}</H1>
      <Lead>{t('Site.About.Licenses.Description')}</Lead>
      <div className="flex items-start gap-3 rounded-blue-design border border-line bg-panel p-4">
        <Info className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
        <p className="m-0">{t('Site.About.Licenses.Empty')}</p>
      </div>
      <h2 className="mb-2 mt-9 text-xl font-semibold">{t('Site.About.Licenses.Third.Title')}</h2>
      <p className="m-0 mb-4 text-mute">{t('Site.About.Licenses.Third.Description')}</p>
      <LicensesList />
      <div className="mt-6">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={14} aria-hidden />}
          onClick={() => window.history.back()}
        >
          {t('Site.Back.Action')}
        </Button>
      </div>
    </>
  );
}
