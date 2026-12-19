import { ListChecks } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from './cn';
import type { Lang } from './footerStatus';

export interface FooterJob {
  label: string;
  /** 0 to 1. Values outside the range are clamped. */
  progress: number;
}

/** Count and average progress (0 to 1) of the running jobs. Pure, so it is tested on its own. */
export function jobSummary(jobs: readonly FooterJob[]): { count: number; progress: number } {
  if (jobs.length === 0) return { count: 0, progress: 0 };
  const clamp = (p: number) => (Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0);
  const sum = jobs.reduce((acc, j) => acc + clamp(j.progress), 0);
  return { count: jobs.length, progress: sum / jobs.length };
}

const TEXT: Record<
  Lang,
  { one: string; many: string; popup: string; progress: string; pct: (n: number) => string }
> = {
  en: {
    one: 'job running',
    many: 'jobs running',
    popup: 'Running jobs',
    progress: 'Progress',
    pct: (n) => `${n}%`,
  },
  fr: {
    one: 'tâche en cours',
    many: 'tâches en cours',
    popup: 'Tâches en cours',
    progress: 'Progression',
    pct: (n) => `${n} %`,
  },
};

/** Running-job pill for the footer: count and a mini progress bar. Click opens the list of jobs. */
export function FooterJobs({ jobs, lang = 'en' }: { jobs: readonly FooterJob[]; lang?: Lang }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const t = TEXT[lang];
  const { count, progress } = jobSummary(jobs);
  const pct = Math.round(progress * 100);
  const summary = `${count} ${count === 1 ? t.one : t.many}`;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-6 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--ap-border)] bg-transparent px-2 py-0.5 text-[var(--ap-text)] hover:bg-[var(--ap-text)]/10 max-sm:min-h-11 max-sm:px-3 active:bg-[var(--ap-text)]/20"
      >
        <ListChecks size={13} aria-hidden="true" className="text-[var(--ap-text-muted)]" />
        <span>{summary}</span>
        <span
          role="progressbar"
          aria-label={t.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-1 w-12 overflow-hidden rounded-full bg-[var(--ap-text)]/15"
        >
          <span className="block h-full bg-[var(--ap-accent)]" style={{ width: `${pct}%` }} />
        </span>
      </button>
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label={t.popup}
          className={cn(
            'absolute right-0 bottom-full mb-2 w-72 max-w-[85vw] max-h-[50vh] overflow-y-auto rounded-blue-design-sm border border-[var(--ap-border)] bg-[var(--ap-bg)] p-3 shadow-lg',
          )}
        >
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {jobs.map((j) => {
              const p = Math.round(jobSummary([j]).progress * 100);
              return (
                <li key={j.label} className="flex flex-col gap-1">
                  <span className="flex items-center justify-between gap-3 text-[var(--ap-text)]">
                    <span className="min-w-0 truncate">{j.label}</span>
                    <span className="shrink-0 font-mono text-[var(--ap-text-muted)]">
                      {t.pct(p)}
                    </span>
                  </span>
                  <span
                    role="progressbar"
                    aria-label={j.label}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={p}
                    className="h-1 overflow-hidden rounded-full bg-[var(--ap-text)]/15"
                  >
                    <span
                      className="block h-full bg-[var(--ap-accent)]"
                      style={{ width: `${p}%` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
