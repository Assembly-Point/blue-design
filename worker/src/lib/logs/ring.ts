/**
 * ring.ts: a bounded in-memory log of request lines, newest last.
 * Lives per isolate: each Worker isolate keeps its own ring, so the tail shows what that isolate served.
 * Keeps at most LOG_CAPACITY lines; the oldest line drops first.
 * Lines hold only time, method, path, status and duration. Never bodies, headers or query strings.
 */

export const LOG_CAPACITY = 200;

export class LogRing {
  private readonly lines: string[] = [];

  constructor(private readonly capacity: number = LOG_CAPACITY) {}

  append(line: string): void {
    this.lines.push(line);
    if (this.lines.length > this.capacity) this.lines.splice(0, this.lines.length - this.capacity);
  }

  /** The last n lines, oldest first. */
  tail(n: number = this.capacity): string[] {
    if (n <= 0) return [];
    return this.lines.slice(-n);
  }
}

export const serverLog = new LogRing();
