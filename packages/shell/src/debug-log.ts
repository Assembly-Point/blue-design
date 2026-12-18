/**
 * debug-log.ts: the app's in-memory log, the source of what the DebugLog panel shows.
 *
 * Context: APDS apps record what happens (errors, warnings, notable steps) so a problem can be
 * understood later, including on a user's device. This file is the log itself; DebugLog.tsx shows it.
 * What it implements: LogLevel (debug, info, warn, error), LogEntry, createLog (a bounded list that
 * keeps the newest entries, 500 by default, and notifies subscribers), the shared appLog instance,
 * filterByLevel (keeps entries at or above a level), formatLine (one readable line per entry) and
 * copyForAi (the visible lines plus app context, as one block to paste into an assistant).
 * Gotcha: the log lives only in memory, so it is empty after a reload. Copy it before reloading.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export const LEVELS: readonly LogLevel[] = ['debug', 'info', 'warn', 'error'];

export interface LogEntry {
  t: number;
  level: LogLevel;
  tag: string;
  msg: string;
}

const rank = (l: LogLevel) => LEVELS.indexOf(l);

/** Ring buffer with subscribers. Keeps the newest `cap` entries. */
export function createLog(cap = 500) {
  let entries: LogEntry[] = [];
  const subs = new Set<() => void>();
  const emit = () => {
    for (const s of subs) s();
  };
  return {
    add(level: LogLevel, tag: string, msg: string, t = Date.now()) {
      entries = [...entries, { t, level, tag, msg }].slice(-cap);
      emit();
    },
    all: () => entries,
    clear() {
      entries = [];
      emit();
    },
    /** Puts back a log saved before clear() (Undo). */
    restore(saved: readonly LogEntry[]) {
      entries = saved.slice(-cap);
      emit();
    },
    subscribe(fn: () => void) {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
  };
}

export const appLog = createLog();

/** Entries at `min` level or above. */
export const filterByLevel = (es: readonly LogEntry[], min: LogLevel): LogEntry[] =>
  es.filter((e) => rank(e.level) >= rank(min));

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (t: number) => {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

/** Console-standard line: HH:MM:SS LEVEL tag message. */
export const formatLine = (e: LogEntry): string =>
  `${clock(e.t)} ${e.level.toUpperCase().padEnd(5)} ${e.tag.slice(0, 10).padEnd(10)} ${e.msg}`;

/** Plain-text block an AI assistant can read: context header then the lines, fenced. */
export function copyForAi(es: readonly LogEntry[], context: Record<string, string> = {}): string {
  const fence = '```';
  const head = Object.entries(context).map(([k, v]) => `${k}: ${v}`);
  return [`${fence}text`, ...head, ...(head.length ? [''] : []), ...es.map(formatLine), fence].join(
    '\n',
  );
}
