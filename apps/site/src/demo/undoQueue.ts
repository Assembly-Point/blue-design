/** Delays a destructive action so it can be undone. Each key is independent: undoing one never touches the others. */
export class UndoQueue {
  private timers = new Map<string, { timer: ReturnType<typeof setTimeout>; commit: () => void }>();

  constructor(private readonly delayMs = 6000) {}

  /** Runs `commit` after the delay unless `undo(key)` is called first. */
  schedule(key: string, commit: () => void, onDone?: () => void) {
    this.cancel(key);
    const timer = setTimeout(() => {
      this.timers.delete(key);
      commit();
      onDone?.();
    }, this.delayMs);
    this.timers.set(key, { timer, commit });
  }

  has(key: string) {
    return this.timers.has(key);
  }

  /** Cancels a pending commit. Returns true when there was one. */
  undo(key: string) {
    return this.cancel(key);
  }

  /** Commits everything still waiting now (page leave). */
  flush() {
    for (const [key, { timer, commit }] of [...this.timers]) {
      clearTimeout(timer);
      this.timers.delete(key);
      commit();
    }
  }

  private cancel(key: string) {
    const entry = this.timers.get(key);
    if (!entry) return false;
    clearTimeout(entry.timer);
    this.timers.delete(key);
    return true;
  }
}
