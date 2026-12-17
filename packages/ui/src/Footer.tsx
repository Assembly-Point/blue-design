import { GitCommitHorizontal, Hammer, Tag } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { cn } from './cn';
import {
  type HealthReply,
  type Lang,
  relativeTime,
  type StatusLevel,
  type StatusResult,
  toStatus,
} from './footerStatus';

declare const __APDS_VERSION__: string | undefined;
declare const __APDS_BUILD_TIME__: string | undefined;
declare const __APDS_COMMIT__: string | undefined;

/** Build facts injected by `buildDefines()` from `@apds/ui/build-info`; empty when it is not wired. */
export function readBuildInfo() {
  return {
    version: typeof __APDS_VERSION__ === 'string' ? __APDS_VERSION__ : '',
    buildTime: typeof __APDS_BUILD_TIME__ === 'string' ? __APDS_BUILD_TIME__ : '',
    commit: typeof __APDS_COMMIT__ === 'string' ? __APDS_COMMIT__ : '',
  };
}

const LABELS: Record<Lang, Record<StatusLevel | 'version' | 'built' | 'checked', string>> = {
  en: {
    ok: 'All systems working',
    degraded: 'Partly working',
    down: 'Not responding',
    offline: 'You are offline',
    checking: 'Checking',
    version: 'Version',
    built: 'Built',
    checked: 'Checked',
  },
  fr: {
    ok: 'Tout fonctionne',
    degraded: 'Fonctionne en partie',
    down: 'Ne répond pas',
    offline: 'Vous êtes hors ligne',
    checking: 'Vérification',
    version: 'Version',
    built: 'Compilé',
    checked: 'Vérifié',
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
  lang?: Lang;
  links?: FooterLink[];
  /** Extra content on the right, e.g. a language switcher. */
  actions?: ReactNode;
  className?: string;
}

function Chip({ icon, title, children }: { icon: ReactNode; title?: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title={title}>
      <span aria-hidden="true" className="inline-flex text-[var(--ap-text-muted)]">
        {icon}
      </span>
      {children}
    </span>
  );
}

/**
 * Page footer: version, how long ago it was built, commit, and live app status.
 * Colours follow the --ap-* tokens, so skins and light/dark apply on their own.
 */
export function Footer({
  version,
  buildTime,
  commit,
  commitUrl,
  healthUrl,
  healthIntervalMs,
  lang = 'en',
  links,
  actions,
  className,
}: FooterProps) {
  const injected = readBuildInfo();
  const v = version ?? injected.version;
  const built = buildTime ?? injected.buildTime;
  const sha = commit ?? injected.commit;
  const t = LABELS[lang];
  const status = useAppStatus(healthUrl, healthIntervalMs);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const builtAgo = built ? relativeTime(built, now, lang) : '';
  const failing = Object.entries(status.parts)
    .filter(([, ok]) => !ok)
    .map(([name]) => name);
  const statusText = failing.length ? `${t[status.level]}: ${failing.join(', ')}` : t[status.level];
  const checkedTitle = status.checkedAt
    ? `${t.checked} ${relativeTime(status.checkedAt, now, lang)}`
    : undefined;

  return (
    <footer
      className={cn(
        'flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--ap-border)] px-4 py-3 text-xs text-[var(--ap-text-muted)]',
        className,
      )}
    >
      {v && (
        <Chip icon={<Tag size={13} />} title={t.version}>
          <span className="font-mono">v{v}</span>
        </Chip>
      )}
      {builtAgo && (
        <Chip icon={<Hammer size={13} />} title={new Date(built).toLocaleString(lang)}>
          {t.built} {builtAgo}
        </Chip>
      )}
      {sha && (
        <Chip icon={<GitCommitHorizontal size={13} />} title={t.version}>
          {commitUrl ? (
            <a
              className="font-mono hover:text-[var(--ap-accent)]"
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
        title={checkedTitle}
        className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--ap-text)]"
      >
        <span
          aria-hidden="true"
          className="size-2 rounded-full"
          style={{ background: DOT[status.level] }}
        />
        {statusText}
      </span>
      <span className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
        {links?.map((l) => (
          <a key={l.href} className="hover:text-[var(--ap-accent)]" href={l.href}>
            {l.label}
          </a>
        ))}
        {actions}
      </span>
    </footer>
  );
}
