/**
 * PagerDemo.tsx: the recipe book of pies, one page per recipe of PIES.
 *
 * Where it lives: apps/site/src/demo, route /demo/pager.
 * What it does: the Pager pages through the six recipes. Each page shows the pie, its numbers (berries,
 * bake time, oven, cost, price, margin), three steps and how many were baked this season. The page number is
 * in the URL (?page=N), so a link opens the same recipe.
 * Gotcha: numbers come from PIES, margins from recipeBook.ts; nothing is retyped on the page.
 */
import { useLocale } from '@blue-design/i18n';
import { LanguageSwitcher, Pager } from '@blue-design/ui';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { L, PIES, type PieRecipe } from '../farm/domain';
import { Ds } from '../farm/xray';
import { photoUrl } from './farmPhotos';
import { usePlayMediaT } from './playMedia.i18n';
import { bakeTimeLabel, pieMargin, STEPS } from './recipeBook';

const PAGE_COUNT = PIES.length;

/** Reads the 1 based ?page=N from the URL, so a link restores the page. */
function pageFromUrl(): number {
  const n = Number(new URLSearchParams(window.location.search).get('page'));
  return Number.isInteger(n) && n >= 1 && n <= PAGE_COUNT ? n - 1 : 0;
}

function writePageToUrl(index: number) {
  const url = new URL(window.location.href);
  url.searchParams.set('page', String(index + 1));
  window.history.replaceState(window.history.state, '', url);
}

const money = (n: number, locale: string) =>
  new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(n);

function RecipePage({ pie }: { pie: PieRecipe }) {
  const t = usePlayMediaT();
  const { locale } = useLocale();
  const margin = pieMargin(pie);
  const facts: [string, string][] = [
    [t('Play.Recipes.Berries'), `${pie.berriesG} g`],
    [t('Play.Recipes.Bake'), bakeTimeLabel(pie.minutes)],
    [t('Play.Recipes.Temp'), `${pie.tempC} °C`],
    [t('Play.Recipes.Cost'), money(pie.costCad, locale)],
    [t('Play.Recipes.Price'), money(pie.priceCad, locale)],
    [t('Play.Recipes.Margin'), `${margin.percent} %`],
  ];
  return (
    <article className="flex min-h-64 flex-col gap-4 rounded-blue-design border border-line p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <img
          src={photoUrl(`pie-${pie.id}.svg`)}
          alt={t('Play.Recipes.Photo.Alt')}
          className="h-44 w-full rounded-blue-design-sm border border-line object-cover sm:w-60"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2 className="m-0 text-2xl font-semibold">{L(pie.name, locale)}</h2>
          <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mute">
            <span className="inline-flex items-center gap-1">
              <Star className="size-4 text-acc" aria-hidden="true" />
              {t('Play.Recipes.Rating', { n: pie.rating })}
            </span>
            <span>{t('Play.Recipes.Baked', { n: pie.baked })}</span>
          </p>
          <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-mute">{label}</dt>
                <dd className="m-0 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div>
        <h3 className="m-0 mb-2 text-sm font-semibold text-mute">
          {t('Play.Recipes.Steps.Title')}
        </h3>
        <ol className="m-0 flex list-decimal flex-col gap-1 pl-5">
          {(STEPS[pie.id] ?? []).map((step) => (
            <li key={step.en}>{L(step, locale)}</li>
          ))}
        </ol>
      </div>
      {pie.id === 'hand' && <p className="m-0 text-sm text-acc">{t('Play.Recipes.Biscuit')}</p>}
    </article>
  );
}

/** The paged viewer with the recipe book, to check keyboard, URL and layout. */
export function PagerDemo() {
  const t = usePlayMediaT();
  const [page, setPage] = useState(pageFromUrl);
  const change = (index: number) => {
    setPage(index);
    writePageToUrl(index);
  };
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Play.Recipes.Title')}</h1>
      <Ds name="Pager">
        <Pager
          pages={PAGE_COUNT}
          page={page}
          onPageChange={change}
          trailing={<LanguageSwitcher variant="toggle" />}
          renderPage={(index) => {
            const pie = PIES[index];
            return pie ? <RecipePage pie={pie} /> : null;
          }}
        />
      </Ds>
    </div>
  );
}
