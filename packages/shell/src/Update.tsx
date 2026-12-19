/**
 * Update.tsx: tells the user when a newer version of the app is live, and offers to reload.
 *
 * Context: Blue Design apps are deployed often (every push to main), so a tab left open can run an old
 * build. Rather than let people work on stale code, the app checks for a newer version and shows a
 * gentle notice. The version file is written at build time (version.ts).
 * What it implements: useNewVersion polls version.json every five minutes and when the tab becomes
 * visible again, and returns the newer version only when it is really newer (isNewer). Three ways
 * to show it: UpdateStrip (a full-width banner), UpdatePill (a small button in the chrome) and
 * UpdateChangelog (the release notes, with a reload button).
 * Gotcha: polling pauses while the tab is hidden, so background tabs do not hit the server.
 */
import { useLocale } from '@blue-design/i18n/core';
import { timeAgo } from '@blue-design/ui';
import { ExternalLink, RefreshCw, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from './catalog';
import { Btn } from './parts';
import { canReload } from './unsaved-guard';
import { fetchVersion, isNewer, type VersionInfo } from './version';
import './shell.css';

/** Polls version.json and returns the newer version when one is out. Pauses while the tab is hidden. */
export function useNewVersion(
  current: string,
  opts: { url?: string; everyMs?: number } = {},
): VersionInfo | null {
  const [info, setInfo] = useState<VersionInfo | null>(null);
  const { url = 'version.json', everyMs = 5 * 60_000 } = opts;
  useEffect(() => {
    let stop = false;
    const check = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const v = await fetchVersion(url);
      if (!stop && v && isNewer(v.version, current)) setInfo(v);
    };
    void check();
    const id = setInterval(check, everyMs);
    const vis = () => !document.hidden && void check();
    document.addEventListener('visibilitychange', vis);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [current, url, everyMs]);
  return info;
}

/**
 * Details of the build that is waiting (when it was made, what is new), read from version.json once
 * `enabled` turns true. Until the file answers, or if it never does, it is just `{ version: '' }`, so
 * a banner can show right away with its title and Reload button and fill in the rest when it can.
 */
export function useWaitingBuildInfo(enabled: boolean, url = 'version.json'): VersionInfo {
  const [info, setInfo] = useState<VersionInfo>({ version: '' });
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void fetchVersion(url).then((found) => {
      if (!cancelled && found) setInfo(found);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, url]);
  return info;
}

export interface UpdateProps {
  info: VersionInfo;
  onReload?: () => void;
  onDismiss?: () => void;
}

const reloadPage = () => location.reload();

/** Reloads only when canReload allows it: unsaved work makes the person confirm first. */
function guardedReload(onReload: () => void, message: string): void {
  if (canReload((m) => window.confirm(m), message)) onReload();
}

/** How many release notes the strip lists; the rest stay in the changelog. */
const MAX_NOTES = 3;

/**
 * What the strip tells the person, ready to draw: how long ago the new build was made (null when the
 * build time is unknown), the build id, and the release notes in the page language.
 * Pure, so it is tested without rendering.
 */
export function describeUpdate(
  info: VersionInfo,
  now: number,
  lang: 'en' | 'fr',
): { ago: string | null; version: string; notes: string[] } {
  const ago = info.builtAt ? timeAgo(info.builtAt, now, lang) : '';
  const localized = lang === 'fr' && info.notesFr?.length ? info.notesFr : info.notes;
  return {
    ago: ago || null,
    version: info.version,
    notes: (localized ?? []).slice(0, MAX_NOTES),
  };
}

/**
 * Variant 1: full-width strip. A title ("A new version is ready"), then when that build was made and
 * its id, then what is new, then Reload / Later.
 */
export function UpdateStrip({ info, onReload = reloadPage, onDismiss }: UpdateProps) {
  const t = useT();
  const lang = useLocale().locale === 'fr' ? 'fr' : 'en';
  const { ago, version, notes } = describeUpdate(info, Date.now(), lang);
  const meta = [ago ? t('Shell.Update.Built.Label', { ago }) : '', version]
    .filter(Boolean)
    .join(' · ');
  return (
    <div className="aps aps-strip aps-update" role="status">
      <Sparkles size={16} aria-hidden />
      <div className="aps-update-body">
        <strong className="aps-update-title">{t('Shell.Update.Ready.Title')}</strong>
        {meta && <span className="aps-update-meta">{meta}</span>}
        {notes.length > 0 && (
          <>
            <span className="aps-update-sub">{t('Shell.Update.WhatsNew.Title')}</span>
            <ul className="aps-update-notes">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      <Btn
        tone="primary"
        className="aps-strip-go"
        icon={<RefreshCw size={16} />}
        label={t('Shell.Update.Reload.Action')}
        aria-label={t('Shell.Update.Reload.Action')}
        onClick={() => guardedReload(onReload, t('Shell.Update.Unsaved.Confirm'))}
      />
      {onDismiss && (
        <Btn
          className="aps-ghost aps-strip-x"
          icon={<X size={16} />}
          label={t('Shell.Update.Later.Action')}
          aria-label={t('Shell.Update.Later.Action')}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}

/** Variant 2: small live pill, one tap to reload. */
export function UpdatePill({ info, onReload = reloadPage }: UpdateProps) {
  const t = useT();
  return (
    <button
      type="button"
      className="aps aps-pill"
      onClick={() => guardedReload(onReload, t('Shell.Update.Unsaved.Confirm'))}
      aria-label={`${t('Shell.Update.Ready.Title')} ${info.version}`}
      style={{ cursor: 'pointer' }}
    >
      <span className="aps-live" aria-hidden />
      {info.version}
      <RefreshCw size={14} aria-hidden />
    </button>
  );
}

/** Variant 3: strip that links to the changelog (what's new) instead of showing notes. */
export function UpdateChangelog({ info, onReload = reloadPage, onDismiss }: UpdateProps) {
  const t = useT();
  return (
    <div className="aps aps-strip" role="status">
      <Sparkles size={16} aria-hidden />
      <span>{t('Shell.Update.WhatsNew.Title')}</span>
      {info.changelogUrl && (
        <a
          href={info.changelogUrl}
          target="_blank"
          rel="noreferrer"
          style={{ textDecoration: 'none' }}
        >
          <Btn
            tabIndex={-1}
            icon={<ExternalLink size={16} />}
            label={t('Shell.Update.Changelog.Action')}
          />
        </a>
      )}
      <Btn
        tone="primary"
        className="aps-strip-go"
        icon={<RefreshCw size={16} />}
        label={t('Shell.Update.Reload.Action')}
        aria-label={t('Shell.Update.Reload.Action')}
        onClick={() => guardedReload(onReload, t('Shell.Update.Unsaved.Confirm'))}
      />
      {onDismiss && (
        <Btn
          className="aps-ghost aps-strip-x"
          icon={<X size={16} />}
          aria-label={t('Shell.Update.Later.Action')}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
