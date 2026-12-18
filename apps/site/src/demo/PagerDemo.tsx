import { LanguageSwitcher, Pager } from '@blue-design/ui';
import { useState } from 'react';
import { useSiteT } from '../i18n';

const PAGE_COUNT = 6;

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

/** The paged viewer with a few sample pages, to check keyboard, URL and layout. */
export function PagerDemo() {
  const t = useSiteT();
  const [page, setPage] = useState(pageFromUrl);
  const change = (index: number) => {
    setPage(index);
    writePageToUrl(index);
  };
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Pager.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Pager.Intro')}</p>
      <Pager
        pages={PAGE_COUNT}
        page={page}
        onPageChange={change}
        trailing={<LanguageSwitcher variant="toggle" />}
        renderPage={(index) => (
          <article className="flex min-h-64 items-center justify-center rounded-blue-design border border-line p-6 text-2xl font-semibold">
            {index + 1}
          </article>
        )}
      />
    </div>
  );
}
