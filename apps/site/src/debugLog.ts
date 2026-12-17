/**
 * Browser console buffer: keeps the last console entries in memory so the /tests page can show
 * and copy them. Installing wraps console.* and still calls the original, so the devtools output
 * does not change.
 */

export type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  id: number;
  time: string;
  level: LogLevel;
  text: string;
}

export const LOG_LEVELS: readonly LogLevel[] = ['log', 'info', 'warn', 'error', 'debug'];

/** Renders one console argument: errors keep their stack, objects become JSON when possible. */
export function formatArg(arg: unknown): string {
  if (arg instanceof Error) return arg.stack ?? `${arg.name}: ${arg.message}`;
  if (typeof arg === 'string') return arg;
  if (arg === undefined) return 'undefined';
  if (typeof arg === 'object' && arg !== null) {
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  }
  return String(arg);
}

/** Joins the arguments of one console call into a single line of text. */
export function formatArgs(args: readonly unknown[]): string {
  return args.map(formatArg).join(' ');
}

/** Plain text for the copy button: one entry per line, oldest first. */
export function entriesToText(entries: readonly LogEntry[]): string {
  return entries.map((e) => `${e.time} [${e.level}] ${e.text}`).join('\n');
}

export interface LogBuffer {
  push(level: LogLevel, args: readonly unknown[], now?: Date): LogEntry;
  entries(): LogEntry[];
  clear(): void;
  /** Puts saved entries back in front of anything logged since, keeping the ring size. */
  restore(saved: readonly LogEntry[]): void;
  subscribe(listener: () => void): () => void;
}

/** A ring buffer of the last `limit` entries. Listeners run after each push or clear. */
export function createLogBuffer(limit = 200): LogBuffer {
  let items: LogEntry[] = [];
  let nextId = 1;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const l of listeners) l();
  };
  return {
    push(level, args, now = new Date()) {
      const entry: LogEntry = {
        id: nextId++,
        time: now.toISOString(),
        level,
        text: formatArgs(args),
      };
      items = [...items, entry].slice(-limit);
      notify();
      return entry;
    },
    entries: () => items,
    clear() {
      items = [];
      notify();
    },
    restore(saved) {
      items = [...saved, ...items].slice(-limit);
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** The buffer the app shares. */
export const consoleBuffer = createLogBuffer();

type ConsoleLike = Partial<Record<LogLevel, (...args: unknown[]) => void>>;

/**
 * Wraps the console methods so each call is also pushed to `buffer`. Returns a function that
 * restores the originals. Calling it twice on the same target wraps again, so install once.
 */
export function installConsoleBuffer(
  target: ConsoleLike,
  buffer: LogBuffer = consoleBuffer,
): () => void {
  const originals = new Map<LogLevel, (...args: unknown[]) => void>();
  for (const level of LOG_LEVELS) {
    const original = target[level];
    if (typeof original !== 'function') continue;
    originals.set(level, original);
    target[level] = (...args: unknown[]) => {
      buffer.push(level, args);
      original.apply(target, args);
    };
  }
  return () => {
    for (const [level, original] of originals) target[level] = original;
  };
}
