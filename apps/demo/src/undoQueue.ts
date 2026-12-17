/**
 * undoQueue.ts: a small timer that gives a destructive action a short undo window.
 *
 * Where it lives: apps/demo/src, used by SyncDemo.tsx when an item is deleted.
 * Problem: a delete that happens at once is final and frightening. Users want a few seconds to
 * change their mind, without a confirmation dialog for every action.
 * What it does: schedule(key, commit) waits six seconds (the default), then runs commit. Calling
 * undo(key) before that cancels it. Each key has its own timer, so undoing one delete never stops
 * another. has(key) tells the UI whether an undo is still possible.
 * Gotcha: the timer lives in memory. A page reload inside the window cancels the delete, so the
 * item comes back rather than being lost.
 */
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
