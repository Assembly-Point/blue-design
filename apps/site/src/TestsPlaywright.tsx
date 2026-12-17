/**
 * TestsPlaywright.tsx: the end-to-end section of /tests, summarising the Playwright JSON report.
 *
 * Where it lives: apps/site/src, used by TestsPage. scripts/build.mjs copies
 * playwright-report/results.json to /design/playwright-report.json when CI produced it.
 * What it shows: pass, fail, skip and flaky counts and the total duration (from the report's stats).
 * Gotcha: a missing file is an empty state, never a green result that nothing produced.
 */
import { useQuery } from '@tanstack/react-query';
import { useSiteT } from './i18n';

/** The fields of Playwright's JSON reporter that this section reads. */
export interface PlaywrightStats {
  expected: number;
  unexpected: number;
  skipped: number;
  flaky: number;
  duration: number;
}

export function summarisePlaywright(json: unknown): PlaywrightStats | null {
  const s = (json as { stats?: Partial<PlaywrightStats> } | null)?.stats;
  if (!s) return null;
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  return {
    expected: n(s.expected),
    unexpected: n(s.unexpected),
    skipped: n(s.skipped),
    flaky: n(s.flaky),
    duration: n(s.duration),
  };
}

async function loadPlaywright(): Promise<PlaywrightStats | null> {
  const res = await fetch('/design/playwright-report.json', { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`playwright report ${res.status}`);
  return summarisePlaywright(await res.json());
}

export function PlaywrightReport() {
  const t = useSiteT();
  const q = useQuery({ queryKey: ['playwright-report'], queryFn: loadPlaywright, retry: false });

  if (q.isPending) return <p className="text-mute">{t('Site.Tests.Playwright.Loading')}</p>;
  if (q.isError || !q.data) {
    return <p className="text-mute">{t('Site.Tests.Playwright.Empty')}</p>;
  }
  const r = q.data;
  return (
    <section className="flex flex-col gap-2" aria-labelledby="playwright-title">
      <h2 id="playwright-title" className="text-lg font-semibold">
        {t('Site.Tests.Playwright.Title')}
      </h2>
      <p>
        <span className="text-ok">{t('Site.Tests.Passing.Label', { n: r.expected })}</span> ·{' '}
        <span className={r.unexpected ? 'text-bad' : 'text-mute'}>
          {t('Site.Tests.Failing.Label', { n: r.unexpected })}
        </span>{' '}
        · <span className="text-mute">{t('Site.Tests.Skipped.Label', { n: r.skipped })}</span>
      </p>
      <p className="text-sm text-mute">
        {t('Site.Tests.Playwright.Duration.Label', { s: (r.duration / 1000).toFixed(1) })}
      </p>
    </section>
  );
}
