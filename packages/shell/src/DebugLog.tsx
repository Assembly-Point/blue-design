import { Check, ClipboardCopy, Trash2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { appLog, copyForAi, filterByLevel, formatLine, LEVELS, type LogLevel } from './debug-log';
import { useT } from './messages';
import { Btn } from './parts';
import './shell.css';

export function DebugLog({ context = {} }: { context?: Record<string, string> }) {
  const t = useT();
  const entries = useSyncExternalStore(appLog.subscribe, appLog.all, appLog.all);
  const [level, setLevel] = useState<LogLevel>('info');
  const [copied, setCopied] = useState(false);
  const shown = filterByLevel(entries, level);
  return (
    <div className="aps" style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <fieldset
          className="aps-fs"
          aria-label={t('logLevel')}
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
          label={copied ? t('copied') : t('copyForAi')}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copyForAi(shown, context));
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            } catch {
              // clipboard denied: nothing to do
            }
          }}
        />
        <Btn icon={<Trash2 size={16} />} label={t('clear')} onClick={() => appLog.clear()} />
      </div>
      <pre className="aps-log" aria-live="polite">
        {shown.length === 0 ? (
          <span className="aps-mute">{t('emptyLog')}</span>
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
