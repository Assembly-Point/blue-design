/**
 * DeveloperTools.tsx: the /about/developer page, with the ids and paths switch, a debug panel and
 * the console log viewer. Only open when developer mode is on.
 *
 * Where it lives: apps/site/src, route in router.tsx, linked from About.tsx.
 * Problem: when something breaks, a developer needs the path, the state and the console output in
 * one place, without opening the browser devtools.
 * What it does: the debug panel copies a snapshot of the state. The log viewer shows the entries
 * from debugLog.ts, newest first, with a copy and a clear button. The level filter is the
 * experimental log-levels flag.
 * Gotcha: console output is captured from page load (main.tsx installs the buffer once). Do not
 * install it again here, or every entry would be logged twice.
 */
import { Badge, Button, Switch } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import {
  Bug,
  Copy,
  Info,
  List,
  OctagonAlert,
  ScrollText,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { consoleBuffer, entriesToText, LOG_LEVELS, type LogLevel } from './debugLog';
import { setShowIds, useLabs } from './labs';
import { useLabsT } from './labs.i18n';

const H2 = ({ children }: { children: string }) => (
  <h2 className="mb-2 mt-7 text-xl font-semibold">{children}</h2>
);

const LEVEL_ICONS = {
  all: List,
  log: ScrollText,
  info: Info,
  warn: TriangleAlert,
  error: OctagonAlert,
  debug: Bug,
} as const;

const PANEL = 'rounded-blue-design border border-line bg-panel p-4';

function copy(text: string): void {
  void globalThis.navigator?.clipboard?.writeText(text);
}

export function DeveloperToolsPage() {
  const t = useLabsT();
  const labs = useLabs();
  const entries = useSyncExternalStore(
    consoleBuffer.subscribe,
    () => consoleBuffer.entries(),
    () => consoleBuffer.entries(),
  );
  const [level, setLevel] = useState<LogLevel | 'all'>('all');

  if (!labs.devMode) {
    return (
      <>
        <p className="m-0 text-mute">{t('labs.dev.off')}</p>
        <div className="mt-4">
          <Link to="/about" className="text-acc">
            {t('labs.dev.open')}
          </Link>
        </div>
      </>
    );
  }

  const shown = entries
    .filter((e) => labs.flags['log-levels'] !== true || level === 'all' || e.level === level)
    .slice()
    .reverse();
  const state = {
    path: globalThis.location?.pathname ?? '',
    userAgent: globalThis.navigator?.userAgent ?? '',
    viewport: `${globalThis.innerWidth ?? 0}x${globalThis.innerHeight ?? 0}`,
    flags: labs.flags,
    logEntries: entries.length,
  };

  return (
    <>
      <H2>{t('labs.tools.title')}</H2>
      <div className={`${PANEL} flex flex-col gap-3`}>
        <div className="flex items-center gap-4">
          <span className="mr-auto font-semibold">{t('labs.ids.title')}</span>
          <Switch
            label={t('labs.ids.title')}
            checked={labs.showIds}
            onChange={(on) => setShowIds(on)}
          />
        </div>
        {labs.showIds && (
          <p className="m-0 break-all font-mono text-sm text-mute">
            {t('labs.ids.path')} {state.path}
          </p>
        )}
      </div>

      <H2>{t('labs.debug.title')}</H2>
      <div className={PANEL}>
        <pre
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard (axe scrollable-region-focusable)
          tabIndex={0}
          className="m-0 max-h-72 overflow-auto whitespace-pre-wrap break-all font-mono text-xs"
        >
          {JSON.stringify(state, null, 2)}
        </pre>
        <div className="mt-3">
          <Button
            variant="ghost"
            icon={<Copy size={14} aria-hidden />}
            onClick={() => copy(JSON.stringify(state, null, 2))}
          >
            {t('labs.debug.copy')}
          </Button>
        </div>
      </div>

      <H2>{t('labs.log.title')}</H2>
      <div className={`${PANEL} flex flex-col gap-3`}>
        <div className="flex flex-wrap items-center gap-2">
          {labs.flags['log-levels'] === true && (
            <>
              <Badge tone="warn">{t('labs.exp.badge')}</Badge>
              {(['all', ...LOG_LEVELS] as const).map((lv) => {
                const LevelIcon = LEVEL_ICONS[lv];
                return (
                  <Button
                    key={lv}
                    variant={level === lv ? 'primary' : 'ghost'}
                    icon={<LevelIcon size={14} aria-hidden />}
                    onClick={() => setLevel(lv)}
                  >
                    {lv === 'all' ? t('labs.log.all') : lv}
                  </Button>
                );
              })}
            </>
          )}
          <span className="mr-auto" />
          <Button
            variant="ghost"
            icon={<Copy size={14} aria-hidden />}
            onClick={() => copy(entriesToText(shown))}
          >
            {t('labs.log.copy')}
          </Button>
          <Button
            variant="ghost"
            icon={<Trash2 size={14} aria-hidden />}
            onClick={() => consoleBuffer.clear()}
          >
            {t('labs.log.clear')}
          </Button>
        </div>
        {shown.length === 0 ? (
          <p className="m-0 text-sm text-mute">{t('labs.log.empty')}</p>
        ) : (
          <ol className="m-0 max-h-96 list-none overflow-auto p-0 font-mono text-xs">
            {shown.map((e) => (
              <li key={e.id} className="break-all border-b border-line py-1">
                <span className="text-mute">#{e.id} </span>
                <span className="text-mute">[{e.level}] </span>
                {e.text}
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
