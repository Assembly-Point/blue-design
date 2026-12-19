/**
 * PerfToolbar.tsx: the action row of the performance panel: pause, copy a report, save a trace.
 *
 * Context: ported from Chess's performance panel, where pausing freezes the graph so a slow frame
 * can be studied, and the recording can be saved and opened in a real profiler.
 * What it implements: three buttons. Pause freezes what the panel shows (recording itself is the
 * app's business). Copy report puts the text from perfReport on the clipboard, with a tick or an
 * error in its label. Save trace downloads a Chrome trace file named after the app.
 * Gotcha: the report is built when clicked, from the frames on screen, so a paused panel copies
 * exactly what the person is looking at.
 */
import { downloadBlob } from '@blue-design/systems';
import { Button, useCopy } from '@blue-design/ui';
import { Check, Copy, Download, Pause, Play } from 'lucide-react';
import { useT } from './catalog';

export interface PerfToolbarProps {
  paused: boolean;
  onPausedChange: (paused: boolean) => void;
  /** Builds the text report on demand. */
  report: () => string;
  /** Builds the Chrome trace on demand. */
  trace: () => string;
  /** Used in the trace file name. */
  appName: string;
}

/** "Chess XP" becomes "chess-xp", so the file name works on every OS. */
const fileSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'app';

export function PerfToolbar({ paused, onPausedChange, report, trace, appName }: PerfToolbarProps) {
  const t = useT();
  const { state: copyState, copy } = useCopy();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="ghost"
        icon={paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        aria-pressed={paused}
        onClick={() => onPausedChange(!paused)}
      >
        {paused ? t('Charts.Perf.Resume.Action') : t('Charts.Perf.Pause.Action')}
      </Button>
      <Button
        variant="ghost"
        icon={
          copyState === 'copied' ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />
        }
        onClick={() => void copy(report())}
      >
        {copyState === 'copied'
          ? t('Charts.Perf.Report.Copied')
          : copyState === 'failed'
            ? t('Charts.Perf.Report.CopyFailed')
            : t('Charts.Perf.Report.Copy.Action')}
      </Button>
      <Button
        variant="ghost"
        icon={<Download size={14} aria-hidden />}
        onClick={() => {
          const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
          downloadBlob(
            new Blob([trace()], { type: 'application/json' }),
            `${fileSlug(appName)}-trace-${stamp}.json`,
          );
        }}
      >
        {t('Charts.Perf.Trace.Save.Action')}
      </Button>
    </div>
  );
}
