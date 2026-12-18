import { Pager } from '@apds/ui';
import { useState } from 'react';
import { useSiteT } from '../i18n';

const PAGE_COUNT = 6;

/** The paged viewer with a few sample pages, to check keyboard and layout. */
export function PagerDemo() {
  const t = useSiteT();
  const [page, setPage] = useState(0);
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Pager.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.Pager.Intro')}</p>
      <Pager
        pages={PAGE_COUNT}
        page={page}
        onPageChange={setPage}
        renderPage={(index) => (
          <article className="flex min-h-64 items-center justify-center rounded-apds border border-line p-6 text-2xl font-semibold">
            {index + 1}
          </article>
        )}
      />
    </div>
  );
}
