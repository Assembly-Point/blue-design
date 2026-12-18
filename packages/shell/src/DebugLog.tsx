/**
 * DebugLog.tsx: an on-screen view of the app's log, with level filters and a copy-for-AI button.
 *
 * Context: when something goes wrong on a user's device, a developer needs the log without asking
 * the user to open dev tools. Every APDS app writes to the shared log in debug-log.ts, and this
 * panel shows it in Settings (or wherever the app mounts it).
 * What it implements: DebugLog reads the log with useSyncExternalStore, so new lines appear live,
 * filters them by level (debug, info, warn, error), clears the log, and copies the visible lines
 * as one text block, with the context the app passes in, ready to paste into an assistant.
 * Gotcha: the log keeps only the most recent lines (500 by default), so older lines drop off.
 */

import { toasts } from '@apds/feedback';
import { useCopy } from '@apds/ui';
import { Check, ClipboardCopy, Trash2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { useT } from './catalog';
import { appLog, copyForAi, filterByLevel, formatLine, LEVELS, type LogLevel } from './debug-log';
import { Btn } from './parts';
import './shell.css';

export function DebugLog({ context = {} }: { context?: Record<string, string> }) {
  const t = useT();
  const entries = useSyncExternalStore(appLog.subscribe, appLog.all, appLog.all);
  const [level, setLevel] = useState<LogLevel>('info');
  const { copy, copied } = useCopy(1500);
  const shown = filterByLevel(entries, level);
  return (
    <div className="aps" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <fieldset
          className="aps-fs"
          aria-label={t('Shell.DebugLog.Level.Label')}
          style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}
        >
          {LEVELS.map((l) => (
            <Btn
              key={l}
              icon={
                <span
                  style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }}
                />
              }
              label={l}
              aria-pressed={l === level}
              onClick={() => setLevel(l)}
            />
          ))}
        </fieldset>
        <Btn
          icon={copied ? <Check size={16} /> : <ClipboardCopy size={16} />}
          label={copied ? t('Shell.DebugLog.Copied.Status') : t('Shell.DebugLog.CopyForAi.Action')}
          onClick={() => copy(copyForAi(shown, context))}
        />
        <Btn
          icon={<Trash2 size={16} />}
          label={t('Shell.DebugLog.Clear.Action')}
          onClick={() => {
            const saved = appLog.all();
            appLog.clear();
            toasts.undoable({
              title: t('Shell.DebugLog.Clear.Action'),
              label: t('Shell.Undo.Action'),
              onUndo: () => appLog.restore(saved),
            });
          }}
        />
      </div>
      <pre className="aps-log" aria-live="polite">
        {shown.length === 0 ? (
          <span className="aps-mute">{t('Shell.DebugLog.Empty')}</span>
        ) : (
          shown.map((e, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
            <div key={i} data-l={e.level}>
              {formatLine(e)}
            </div>
          ))
        )}
      </pre>
    </div>
  );
}
