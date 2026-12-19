/**
 * TestsPage.tsx: the public /tests page, the latest test results for the build that is live.
 *
 * Where it lives: apps/site/src, the /tests route. CI writes the data file, the page only reads it.
 * Problem: a visitor (or a reviewer) wants to know the tests passed for this exact build, not an old one.
 * What it does: loads /design/test-results.json through useTestResults and shows the passing and
 * failing tests, next to the build they ran on, then the Playwright summary and the console.
 * Gotcha: the page never runs tests. If the file is missing or stale, it shows that, instead of
 * a green result that nothing produced.
 */
import { cn, SkeletonPage } from '@blue-design/ui';
import { RotateCw } from 'lucide-react';
import { ConsolePanel } from './ConsolePanel';
import { useProjectT } from './catalog.project';
import { useTestResults } from './data';
import { useSiteT } from './i18n';
import { PlaywrightReport } from './TestsPlaywright';

/** /tests: passing and failing tests, with the build they ran on, then Playwright and the console. */
export function Tests() {
  const t = useSiteT();
  const farm = useProjectT();
  const q = useTestResults();

  if (q.isPending) {
    return <SkeletonPage blocks={2} label={t('Site.Tests.Loading')} />;
  }
  if (q.isError || !q.data) {
    return (
      <div className="flex flex-col gap-3">
        <p className="max-w-[48rem] text-mute">{farm('Site.Farm.Tests.Lead')}</p>
        <p role={q.isError ? 'alert' : undefined} className="text-mute">
          {t('Site.Tests.Empty')}
        </p>
        <button
          type="button"
          onClick={() => q.refetch()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line px-3 hover:bg-mute/10"
        >
          <RotateCw className="size-4" aria-hidden />
          {t('Site.Tests.Retry.Action')}
        </button>
        <PlaywrightReport />
        <ConsolePanel />
      </div>
    );
  }

  const { build, ran, tests } = q.data;
  const failed = tests.filter((x) => x.status === 'fail').length;
  const passed = tests.filter((x) => x.status === 'pass').length;
  const skipped = tests.filter((x) => x.status === 'skip').length;
  const when = new Date(ran).toLocaleString();

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4">
        <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-2xl font-semibold">{t('Site.Tests.Title')}</h1>
          <p className="text-mute">
            {t('Site.Tests.Build.Label', { build })} · {t('Site.Tests.Ran.Label', { ran: when })}
          </p>
        </header>
        <p className="max-w-[48rem] text-mute">{farm('Site.Farm.Tests.Lead')}</p>
        <p>
          <span className="text-ok">{t('Site.Tests.Passing.Label', { n: passed })}</span> ·{' '}
          <span className={failed ? 'text-bad' : 'text-mute'}>
            {t('Site.Tests.Failing.Label', { n: failed })}
          </span>{' '}
          · <span className="text-mute">{t('Site.Tests.Skipped.Label', { n: skipped })}</span>
        </p>
        <ul className="flex flex-col">
          {tests.map((x) => (
            <li
              key={`${x.file}::${x.name}`}
              className="flex items-start gap-2.5 border-b border-line py-2.5"
            >
              <span
                aria-hidden
                className={cn(
                  'mt-1.5 size-2.5 shrink-0 rounded-full',
                  x.status === 'pass' ? 'bg-ok' : x.status === 'fail' ? 'bg-bad' : 'bg-mute',
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="break-words">{x.name}</p>
                <p className="break-all font-mono text-sm text-mute">{x.file}</p>
                {x.error ? (
                  <pre className="mt-1 whitespace-pre-wrap text-sm text-bad">{x.error}</pre>
                ) : null}
              </div>
              <span className="shrink-0 text-sm text-mute">
                {x.status === 'pass'
                  ? t('Site.Tests.Status.Pass')
                  : x.status === 'fail'
                    ? t('Site.Tests.Status.Fail')
                    : t('Site.Tests.Status.Skip')}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <PlaywrightReport />
      <ConsolePanel />
    </div>
  );
}
