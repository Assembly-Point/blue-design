import { toasts } from '@apds/feedback';
import { cn, useCopy } from '@apds/ui';
import { Copy, Trash2 } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { consoleBuffer, entriesToText, type LogEntry } from './debugLog';
import { useSiteT } from './i18n';
import { ServerLogTail } from './ServerLogTail';

const LEVEL_CLASS: Record<LogEntry['level'], string> = {
  log: 'text-mute',
  info: 'text-mute',
  debug: 'text-mute',
  warn: 'text-acc',
  error: 'text-bad',
};

/** Clears the console buffer and offers Undo for a few seconds; Undo puts the lines back. */
export function clearWithUndo(title: string, undoLabel: string): void {
  const saved = consoleBuffer.entries();
  if (saved.length === 0) return;
  consoleBuffer.clear();
  toasts.undoable({
    title,
    label: undoLabel,
    onUndo: () => consoleBuffer.restore(saved),
    onCommit: () => {},
  });
}

/** The browser console buffer, newest last, with copy and clear. Shown on /tests. */
export function ConsolePanel() {
  const t = useSiteT();
  const entries = useSyncExternalStore(
    consoleBuffer.subscribe,
    () => consoleBuffer.entries(),
    () => [],
  );
  const { copy, state } = useCopy();

  const label =
    state === 'copied'
      ? t('Site.Tests.Console.Copied')
      : state === 'failed'
        ? t('Site.Tests.Console.Copy.Error')
        : t('Site.Tests.Console.Copy.Action');

  return (
    <>
      <section className="flex flex-col gap-3" aria-labelledby="console-title">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="console-title" className="text-xl font-semibold">
            {t('Site.Tests.Console.Title')}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => copy(entriesToText(entries))}
              disabled={entries.length === 0}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line px-3 text-sm hover:bg-mute/10 disabled:opacity-50"
            >
              <Copy className="size-4" aria-hidden />
              {label}
            </button>
            <button
              type="button"
              onClick={() =>
                clearWithUndo(t('Site.Tests.Console.Cleared'), t('Site.Tests.Console.Undo'))
              }
              disabled={entries.length === 0}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line px-3 text-sm hover:bg-mute/10 disabled:opacity-50"
            >
              <Trash2 className="size-4" aria-hidden />
              {t('Site.Tests.Console.Clear.Action')}
            </button>
          </div>
        </header>
        {entries.length === 0 ? (
          <p className="text-mute">{t('Site.Tests.Console.Empty')}</p>
        ) : (
          <ol className="m-0 flex max-h-96 list-none flex-col overflow-auto rounded-md border border-line bg-panel p-0 font-mono text-sm">
            {entries.map((e) => (
              <li
                key={e.id}
                className="flex gap-2 border-b border-line px-3 py-1.5 last:border-b-0"
              >
                <span className="shrink-0 text-mute">{e.time.slice(11, 19)}</span>
                <span className={cn('shrink-0 uppercase', LEVEL_CLASS[e.level])}>{e.level}</span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{e.text}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <ServerLogTail />
    </>
  );
}
