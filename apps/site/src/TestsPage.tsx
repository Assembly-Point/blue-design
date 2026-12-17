import { cn } from '@apds/ui';
import { useTestResults } from './data';

/** /tests: passing and failing tests, with the build they ran on. Data comes from /design/test-results.json, written by CI. */
export function Tests() {
  const q = useTestResults();

  if (q.isPending) {
    return <p className="py-6 text-mute">Loading test results...</p>;
  }
  if (q.isError || !q.data) {
    return (
      <div className="flex flex-col items-start gap-3 py-6">
        <p className="text-mute">No test results available yet.</p>
        <button
          type="button"
          onClick={() => q.refetch()}
          className="rounded-md border border-line px-3 py-1.5 hover:bg-mute/10"
        >
          Retry
        </button>
      </div>
    );
  }

  const { build, ran, tests } = q.data;
  const failed = tests.filter((t) => t.status === 'fail');
  const passed = tests.filter((t) => t.status === 'pass').length;
  const skipped = tests.filter((t) => t.status === 'skip').length;

  return (
    <section className="flex flex-col gap-4 py-6">
      <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="text-2xl font-semibold">Tests</h1>
        <p className="text-mute">
          Build <code className="font-mono">{build}</code> · ran {ran}
        </p>
      </header>
      <p>
        <span className="text-ok">{passed} passing</span> ·{' '}
        <span className={failed.length ? 'text-bad' : 'text-mute'}>{failed.length} failing</span> ·{' '}
        <span className="text-mute">{skipped} skipped</span>
      </p>
      <ul className="flex flex-col">
        {tests.map((t) => (
          <li
            key={`${t.file}::${t.name}`}
            className="flex items-start gap-2.5 border-b border-line py-2.5"
          >
            <span
              aria-hidden
              className={cn(
                'mt-1.5 size-2.5 shrink-0 rounded-full',
                t.status === 'pass' ? 'bg-ok' : t.status === 'fail' ? 'bg-bad' : 'bg-mute',
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="break-words">{t.name}</p>
              <p className="break-all font-mono text-sm text-mute">{t.file}</p>
              {t.error ? (
                <pre className="mt-1 whitespace-pre-wrap text-sm text-bad">{t.error}</pre>
              ) : null}
            </div>
            <span className="shrink-0 text-sm text-mute">
              {t.status === 'pass' ? 'Pass' : t.status === 'fail' ? 'Fail' : 'Skip'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
