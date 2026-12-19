import { ChevronUp, GitCommitHorizontal, Hammer, Tag } from 'lucide-react';
import { type ReactNode, useEffect, useId, useState } from 'react';
import { cn } from './cn';
import { type FooterJob, FooterJobs } from './FooterJobs';
import {
  type HealthReply,
  type Lang,
  relativeTime,
  type StatusLevel,
  type StatusResult,
  toStatus,
} from './footerStatus';

declare const __BLUE_DESIGN_VERSION__: string | undefined;
declare const __BLUE_DESIGN_BUILD_TIME__: string | undefined;
declare const __BLUE_DESIGN_COMMIT__: string | undefined;

/** Build facts injected by `buildDefines()` from `@blue-design/ui/build-info`; empty when it is not wired. */
export function readBuildInfo() {
  return {
    version: typeof __BLUE_DESIGN_VERSION__ === 'string' ? __BLUE_DESIGN_VERSION__ : '',
    buildTime: typeof __BLUE_DESIGN_BUILD_TIME__ === 'string' ? __BLUE_DESIGN_BUILD_TIME__ : '',
    commit: typeof __BLUE_DESIGN_COMMIT__ === 'string' ? __BLUE_DESIGN_COMMIT__ : '',
  };
}

type FooterKey =
  | StatusLevel
  | 'version'
  | 'built'
  | 'checked'
  | 'commit'
  | 'details'
  | 'hide'
  | 'checks'
  | 'partOk'
  | 'partDown'
  | 'connection';

const LABELS: Record<Lang, Record<FooterKey, string>> = {
  en: {
    ok: 'All systems working',
    degraded: 'Partly working',
    down: 'Not responding',
    offline: 'You are offline',
    checking: 'Checking',
    version: 'Version',
    built: 'Built',
    checked: 'Checked',
    commit: 'Commit',
    details: 'Details',
    hide: 'Hide details',
    checks: 'Checks',
    partOk: 'Working',
    partDown: 'Failing',
    connection: 'Connection',
  },
  fr: {
    ok: 'Tout fonctionne',
    degraded: 'Fonctionne en partie',
    down: 'Ne répond pas',
    offline: 'Vous êtes hors ligne',
    checking: 'Vérification',
    version: 'Version',
    built: 'Compilé',
    checked: 'Vérifié',
    commit: 'Révision',
    details: 'Détails',
    hide: 'Masquer les détails',
    checks: 'Vérifications',
    partOk: 'Fonctionne',
    partDown: 'En panne',
    connection: 'Connexion',
  },
};

const DOT: Record<StatusLevel, string> = {
  ok: 'var(--ap-ok)',
  degraded: 'var(--ap-warn)',
  down: 'var(--ap-danger)',
  offline: 'var(--ap-danger)',
  checking: 'var(--ap-text-muted)',
};

/** Polls a health endpoint (JSON with `ok` and optional boolean parts) and follows the browser's online state. */
export function useAppStatus(url: string | undefined, intervalMs = 60_000): StatusResult {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [state, setState] = useState<{ reply: HealthReply | null; at: number | null }>({
    reply: null,
    at: null,
  });

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    const check = async () => {
      let reply: HealthReply | null = null;
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) reply = (await res.json()) as HealthReply;
      } catch {
        reply = null;
      }
      if (alive) setState({ reply, at: Date.now() });
    };
    void check();
    const id = window.setInterval(check, intervalMs);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [url, intervalMs]);

  if (!url) return { level: online ? 'ok' : 'offline', parts: {}, checkedAt: null };
  return toStatus(state.reply, online, state.at);
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  /** Defaults to the injected build version. */
  version?: string;
  /** ISO time of the build. Defaults to the injected one. */
  buildTime?: string;
  commit?: string;
  /** Makes the commit a link, e.g. https://github.com/owner/repo/commit/. The full sha is appended. */
  commitUrl?: string;
  /** Health endpoint to poll. Without it the status only follows the browser being online. */
  healthUrl?: string;
  healthIntervalMs?: number;
  /** Makes the version chip a link, e.g. to the changelog. */
  changelogHref?: string;
  /** Makes the status chip a link, e.g. to the status page. */
  statusHref?: string;
  lang?: Lang;
  links?: FooterLink[];
  /** Extra content on the right, e.g. a language switcher. */
  actions?: ReactNode;
  /** Running jobs: shows a count pill with a progress bar; click opens the list. Hidden when empty. */
  jobs?: FooterJob[];
  /**
   * Draws the bar over the page instead of reserving a row for it. The bar itself ignores touches
   * and the mouse, so a drag that starts on it reaches the page underneath and still scrolls; only
   * the links, buttons and the open details panel take input.
   */
  overlay?: boolean;
  className?: string;
}

function Chip({
  icon,
  title,
  href,
  className,
  children,
}: {
  icon: ReactNode;
  title?: string;
  href?: string;
  className?: string;
  children: ReactNode;
}) {
  const inner = (
    <>
      <span aria-hidden="true" className="inline-flex text-[var(--ap-text-muted)]">
        {icon}
      </span>
      {children}
    </>
  );
  const base = cn(
    'inline-flex items-center gap-1.5 whitespace-nowrap max-sm:min-h-6! max-sm:min-w-0!',
    className,
  );
  if (href) {
    return (
      <a
        className={cn(base, 'rounded-sm hover:text-[var(--ap-accent)] active:bg-ap-press')}
        title={title}
        href={href}
      >
        {inner}
      </a>
    );
  }
  return (
    <span className={base} title={title}>
      {inner}
    </span>
  );
}

/**
 * Page footer, pinned over the bottom of its container: version, build age, commit and live status.
 * The details button opens a panel above the bar with the full facts and every health check.
 * Colours follow the --ap-* tokens, so skins and light/dark apply on their own.
 */
export function Footer({
  version,
  buildTime,
  commit,
  commitUrl,
  healthUrl,
  healthIntervalMs,
  changelogHref,
  statusHref,
  lang = 'en',
  links,
  actions,
  jobs,
  overlay = false,
  className,
}: FooterProps) {
  const injected = readBuildInfo();
  const v = version ?? injected.version;
  const built = buildTime ?? injected.buildTime;
  const sha = commit ?? injected.commit;
  const t = LABELS[lang];
  const status = useAppStatus(healthUrl, healthIntervalMs);
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const builtAgo = built ? relativeTime(built, now, lang) : '';
  const parts = Object.entries(status.parts);
  const failing = parts.filter(([, ok]) => !ok).map(([name]) => name);
  const statusText = failing.length ? `${t[status.level]}: ${failing.join(', ')}` : t[status.level];
  const checkedAgo = status.checkedAt ? relativeTime(status.checkedAt, now, lang) : '';
  const checkedTitle = checkedAgo ? `${t.checked} ${checkedAgo}` : undefined;
  const statusTitle = parts.length
    ? parts.map(([name, ok]) => `${name}: ${ok ? t.partOk : t.partDown}`).join('\n')
    : checkedTitle;

  return (
    <footer
      className={cn(
        // Phones: one short line, as low as the controls allow. Build age, commit and links move into
        // the details panel.
        'relative flex flex-nowrap items-center gap-x-3 border-t border-[var(--ap-border)] bg-[var(--ap-bg)]/90 px-3 py-0 text-[11px] text-[var(--ap-text-muted)] backdrop-blur-md sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:px-4 sm:py-3 sm:text-xs',
        // Overlay: the bar is see-through to touches; only what can be pressed takes them back.
        overlay &&
          'pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_[role=region]]:pointer-events-auto',
        className,
      )}
    >
      {open && (
        <div
          id={panelId}
          role="region"
          aria-label={t.details}
          className="absolute inset-x-0 bottom-full max-h-[60vh] overflow-y-auto border-t border-[var(--ap-border)] bg-[var(--ap-bg)] px-4 py-3 backdrop-blur-md"
        >
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2">
            {v && (
              <>
                <dt>{t.version}</dt>
                <dd className="font-mono text-[var(--ap-text)]">v{v}</dd>
              </>
            )}
            {built && (
              <>
                <dt>{t.built}</dt>
                <dd title={new Date(built).toLocaleString(lang)} className="text-[var(--ap-text)]">
                  {new Date(built).toLocaleString(lang)}
                </dd>
              </>
            )}
            {sha && (
              <>
                <dt>{t.commit}</dt>
                <dd>
                  {commitUrl ? (
                    <a
                      className="font-mono text-[var(--ap-text)] hover:text-[var(--ap-accent)]"
                      href={`${commitUrl}${sha}`}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {sha}
                    </a>
                  ) : (
                    <span className="font-mono text-[var(--ap-text)]">{sha}</span>
                  )}
                </dd>
              </>
            )}
            <dt>{t.connection}</dt>
            <dd className="text-[var(--ap-text)]">{t[status.level]}</dd>
            {parts.length > 0 && (
              <>
                <dt>{t.checks}</dt>
                <dd>
                  <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
                    {parts.map(([name, ok]) => (
                      <li key={name} className="inline-flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full"
                          style={{ background: ok ? 'var(--ap-ok)' : 'var(--ap-danger)' }}
                        />
                        <span className="font-mono text-[var(--ap-text)]">{name}</span>
                        <span>{ok ? t.partOk : t.partDown}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
            {checkedAgo && (
              <>
                <dt>{t.checked}</dt>
                <dd>{checkedAgo}</dd>
              </>
            )}
          </dl>
          {links && links.length > 0 && (
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 sm:hidden">
              {links.map((l) => (
                <li key={l.href}>
                  <a className="hover:text-[var(--ap-accent)]" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {v && (
        <Chip icon={<Tag size={13} />} title={t.version} href={changelogHref}>
          <span className="font-mono">v{v}</span>
        </Chip>
      )}
      {builtAgo && (
        <Chip
          icon={<Hammer size={13} />}
          title={new Date(built).toLocaleString(lang)}
          className="max-sm:hidden"
        >
          {t.built} {builtAgo}
        </Chip>
      )}
      {sha && (
        <Chip icon={<GitCommitHorizontal size={13} />} title={t.commit} className="max-sm:hidden">
          {commitUrl ? (
            <a
              className="inline-flex items-center font-mono hover:text-[var(--ap-accent)]"
              href={`${commitUrl}${sha}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              {sha}
            </a>
          ) : (
            <span className="font-mono">{sha}</span>
          )}
        </Chip>
      )}
      <span
        role="status"
        title={statusTitle}
        className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap max-sm:whitespace-normal text-[var(--ap-text)]"
      >
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full"
          style={{ background: DOT[status.level] }}
        />
        {statusHref ? (
          <a
            className="inline-flex min-w-0 items-center hover:text-[var(--ap-accent)] max-sm:min-h-0!"
            href={statusHref}
          >
            <span className="min-w-0 sm:truncate max-sm:leading-tight">{statusText}</span>
          </a>
        ) : (
          <span className="min-w-0 sm:truncate max-sm:leading-tight">{statusText}</span>
        )}
      </span>
      <span className="ml-auto flex shrink-0 flex-nowrap items-center gap-x-4 gap-y-2 sm:flex-wrap">
        {jobs && jobs.length > 0 && <FooterJobs jobs={jobs} lang={lang} />}
        {links?.map((l) => (
          <a
            key={l.href}
            className="inline-flex items-center hover:text-[var(--ap-accent)] max-sm:hidden"
            href={l.href}
          >
            {l.label}
          </a>
        ))}
        {actions}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? t.hide : t.details}
          title={open ? t.hide : t.details}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex size-5 cursor-pointer max-sm:min-h-0! max-sm:min-w-0! sm:size-8 items-center justify-center rounded-blue-design-sm border-0 bg-transparent text-[var(--ap-text-muted)] hover:bg-[var(--ap-text)]/10 hover:text-[var(--ap-text)] active:bg-[var(--ap-text)]/20"
        >
          <ChevronUp
            size={14}
            aria-hidden="true"
            className={cn('transition-transform', open && 'rotate-180')}
          />
        </button>
      </span>
    </footer>
  );
}
