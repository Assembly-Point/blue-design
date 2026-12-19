/**
 * WatchedFolder.tsx: the card that shows a folder an app watches, and lets the user scan it now.
 *
 * Context: a batch app (imports, a photo library) watches one folder and scans it on a timer. The
 * user needs to see which folder it is, how often it checks, when it last scanned and what came
 * out, and to start a scan or pause the watch.
 * What it implements: the path (middle-truncated, with a copy button and a Browse button), a native
 * interval select, an Actif or En pause pill, an enable switch, a Scan now button with a running
 * state, the last scan time and result, and an error line.
 * Gotcha: the card never scans or reads the disk. Every action is a callback the app answers; the
 * scan state (scanning, progress, error) comes in as props.
 */

import { Button, Switch } from '@blue-design/ui';
import { Copy, FolderOpen, RefreshCw } from 'lucide-react';
import { useId } from 'react';
import { useDataT } from './catalog';
import { INTERVAL_OPTIONS, splitPathTail } from './watched-folder-model';

export interface WatchedFolderProps {
  path: string;
  onBrowse?: () => void;
  intervalMinutes: number;
  onIntervalChange: (minutes: number) => void;
  active: boolean;
  onToggleActive: (active: boolean) => void;
  onScanNow: () => void;
  /** When the last scan ran, already formatted by the app. */
  lastScan?: string;
  /** What the last scan found, already formatted by the app. */
  lastResult?: string;
  scanning?: boolean;
  /** Progress text shown while scanning, such as "120 sur 800 fichiers". */
  progress?: string;
  error?: string;
}

const intervalKey = {
  5: 'Data.Watched.Interval.Every5Min',
  15: 'Data.Watched.Interval.Every15Min',
  60: 'Data.Watched.Interval.Every1Hour',
  360: 'Data.Watched.Interval.Every6Hours',
  1440: 'Data.Watched.Interval.Daily',
} as const;

const pillClass = 'rounded-full px-2 py-0.5 text-xs font-medium';
const controlClass =
  'w-full rounded-blue-design-sm border border-line bg-bg px-2 py-1 text-sm text-fg outline-none focus:border-acc';

export function WatchedFolder({
  path,
  onBrowse,
  intervalMinutes,
  onIntervalChange,
  active,
  onToggleActive,
  onScanNow,
  lastScan,
  lastResult,
  scanning = false,
  progress,
  error,
}: WatchedFolderProps) {
  const t = useDataT();
  const intervalId = useId();
  const titleId = useId();
  const hintId = useId();
  const hasPath = path.trim() !== '';
  const copyPath = () => {
    void navigator.clipboard?.writeText(path);
  };

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-4"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="text-sm font-semibold text-fg">
          {t('Data.Watched.Label')}
        </h3>
        <span
          className={`${pillClass} ${active ? 'bg-ok/15 text-ok' : 'bg-fg/10 text-muted'}`}
          role="status"
        >
          {active ? t('Data.Watched.Pill.Active') : t('Data.Watched.Pill.Paused')}
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className="flex min-w-0 flex-1 rounded-blue-design-sm border border-line bg-bg px-2 py-1 font-mono text-xs text-fg"
          title={hasPath ? path : undefined}
        >
          {hasPath ? (
            <>
              <span className="min-w-0 truncate">{splitPathTail(path).head}</span>
              <span className="shrink-0 whitespace-nowrap">{splitPathTail(path).tail}</span>
            </>
          ) : (
            t('Data.Watched.Path.Empty')
          )}
        </span>
        <Button
          variant="ghost"
          icon={<Copy size={16} aria-hidden="true" />}
          aria-label={t('Data.Watched.Copy.Action')}
          title={t('Data.Watched.Copy.Action')}
          disabled={!hasPath}
          onClick={copyPath}
        />
        {onBrowse && (
          <Button
            variant="secondary"
            icon={<FolderOpen size={16} aria-hidden="true" />}
            onClick={onBrowse}
          >
            {t('Data.Watched.Browse.Action')}
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={intervalId} className="text-xs text-muted">
          {t('Data.Watched.Interval.Label')}
        </label>
        <select
          id={intervalId}
          className={controlClass}
          value={intervalMinutes}
          onChange={(e) => onIntervalChange(Number(e.target.value))}
        >
          {INTERVAL_OPTIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {t(intervalKey[minutes])}
            </option>
          ))}
        </select>
      </div>

      <p className="text-xs text-muted">
        {lastScan
          ? t('Data.Watched.LastScan.Value', { time: lastScan })
          : t('Data.Watched.LastScan.None')}
        {lastResult && !scanning ? ` · ${lastResult}` : ''}
      </p>

      {scanning && progress && (
        <p className="text-sm text-fg" role="status">
          {progress}
        </p>
      )}

      {error && (
        <p className="text-sm text-bad" role="alert">
          {t('Data.Watched.Error.Title')} {error}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Switch
            checked={active}
            onChange={onToggleActive}
            label={t('Data.Watched.Toggle.Label')}
            disabled={!hasPath && !active}
          />
          <span className="text-sm text-fg">{t('Data.Watched.Toggle.Label')}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Button
            variant="primary"
            icon={<RefreshCw size={16} aria-hidden="true" />}
            loading={scanning}
            disabled={!hasPath}
            aria-describedby={!hasPath ? hintId : undefined}
            onClick={onScanNow}
          >
            {scanning ? t('Data.Watched.Scan.Running') : t('Data.Watched.Scan.Action')}
          </Button>
          {!hasPath && (
            <span id={hintId} className="text-xs text-muted">
              {t('Data.Watched.Scan.NeedPath')}
            </span>
          )}
        </div>
      </footer>
    </section>
  );
}
