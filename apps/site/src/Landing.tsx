/**
 * Landing.tsx: the front page (/) of Bleuet, the tool for growing blueberries, built with the system it presents.
 *
 * Where it lives: apps/site/src, the root route in router.tsx.
 * Problem: the front door has to feel like a real product site, and prove the joke at the same time: the
 * tool and the design system are one thing, so the page shows the working tool, not a picture of it.
 * What it does: a hero (LandingHero), the live farm dashboard inside a <Ds> frame as the proof, a strip that
 * names the real design-system pieces the farm tool uses (each links to its entry on the Components page),
 * the dogfooding line with Biscuit, and honest feature cards that open the matching demo.
 * Gotcha: no sentence lives in this file, text comes from catalog.landing.ts. The dashboard is demo data
 * generated in the browser, and the page says so under it.
 */
import { Link } from '@tanstack/react-router';
import {
  BookOpen,
  Boxes,
  Bug,
  CloudOff,
  KanbanSquare,
  Mail,
  Map as MapIcon,
  PawPrint,
  Table2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useLandingT } from './catalog.landing';
import { Dashboard } from './farm/Dashboard';
import { componentDocHref, Ds } from './farm/xray';
import { LandingHero } from './LandingHero';

const H2 = ({ id, children }: { id: string; children: ReactNode }) => (
  <h2 id={id} className="m-0 text-[clamp(1.375rem,3vw,1.75rem)] font-bold tracking-tight">
    {children}
  </h2>
);

/** The real pieces of the design system that the farm tool is made of. */
const BUILT = [
  { name: 'DataTable', key: 'Site.Landing.Built.DataTable' },
  { name: 'Kanban', key: 'Site.Landing.Built.Kanban' },
  { name: 'XYChart', key: 'Site.Landing.Built.XYChart' },
  { name: 'Gantt', key: 'Site.Landing.Built.Gantt' },
  { name: 'Map2D', key: 'Site.Landing.Built.Map2D' },
  { name: 'Wizard', key: 'Site.Landing.Built.Wizard' },
] as const;

/** Each card opens the demo that really does the thing it says. */
const FEATURES = [
  { id: 'Fields', to: '/app/orchard', Icon: MapIcon },
  { id: 'Tasks', to: '/app/kitchen', Icon: KanbanSquare },
  { id: 'Pies', to: '/app/kitchen', Icon: Table2 },
  { id: 'Offline', to: '/app/picking', Icon: CloudOff },
  { id: 'Pests', to: '/app/pests', Icon: Bug },
  { id: 'Buyers', to: '/app/buyers', Icon: Mail },
] as const;

export function Landing() {
  const t = useLandingT();
  return (
    <div className="flex flex-col gap-14">
      <LandingHero />

      <section aria-labelledby="landing-live" className="flex flex-col gap-4">
        <div className="max-w-[48rem]">
          <H2 id="landing-live">{t('Site.Landing.Live.Title')}</H2>
          <p className="m-0 mt-2 text-mute">{t('Site.Landing.Live.Text')}</p>
        </div>
        <Ds name="Dashboard">
          <Dashboard />
        </Ds>
      </section>

      <section aria-labelledby="landing-built" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-[48rem]">
            <H2 id="landing-built">{t('Site.Landing.Built.Title')}</H2>
            <p className="m-0 mt-2 text-mute">{t('Site.Landing.Built.Text')}</p>
          </div>
          <Link
            to="/components"
            className="inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line px-3.5 text-sm font-semibold text-acc no-underline hover:border-acc"
          >
            <Boxes className="size-4" aria-hidden />
            {t('Site.Landing.Built.All.Action')}
          </Link>
        </div>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5 p-0">
          {BUILT.map(({ name, key }) => (
            <li key={name}>
              <a
                href={componentDocHref(name)}
                className="flex h-full flex-col gap-1.5 rounded-blue-design border border-line bg-panel p-4 text-fg no-underline hover:border-acc"
              >
                <span className="font-mono text-sm font-semibold text-acc">{name}</span>
                <span className="text-sm text-mute">{t(key)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="landing-dogfood"
        className="flex flex-wrap items-center gap-5 rounded-blue-design border border-line bg-panel p-5"
      >
        <PawPrint className="size-8 shrink-0 text-acc" aria-hidden />
        <div className="min-w-0 flex-1 basis-72">
          <H2 id="landing-dogfood">{t('Site.Landing.Dogfood.Title')}</H2>
          <p className="m-0 mt-2 max-w-[48rem] text-mute">{t('Site.Landing.Dogfood.Text')}</p>
        </div>
        <Link
          to="/docs"
          className="inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line px-3.5 text-sm font-semibold text-acc no-underline hover:border-acc"
        >
          <BookOpen className="size-4" aria-hidden />
          {t('Site.Landing.Dogfood.Action')}
        </Link>
      </section>

      <section aria-labelledby="landing-features" className="flex flex-col gap-4">
        <H2 id="landing-features">{t('Site.Landing.Features.Title')}</H2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5 p-0">
          {FEATURES.map(({ id, to, Icon }) => (
            <li key={id}>
              <Link
                to={to}
                className="flex h-full flex-col gap-2 rounded-blue-design border border-line bg-panel p-5 text-fg no-underline hover:border-acc"
              >
                <Icon className="size-5 text-acc" aria-hidden />
                <span className="font-semibold">{t(`Site.Landing.Feature.${id}.Title`)}</span>
                <span className="text-sm text-mute">{t(`Site.Landing.Feature.${id}.Text`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
