export type Handler = (detail: unknown) => void;

/** Minimal typed-by-string event emitter: the spine of the event-driven audio system. */
export class Emitter {
  private handlers = new Map<string, Set<Handler>>();

  on(type: string, h: Handler): () => void {
    const set = this.handlers.get(type) ?? new Set<Handler>();
    this.handlers.set(type, set);
    set.add(h);
    return () => set.delete(h);
  }

  emit(type: string, detail?: unknown) {
    // Copy first: a handler may unsubscribe itself while we iterate.
    for (const h of [...(this.handlers.get(type) ?? [])]) {
      try {
        h(detail);
      } catch (e) {
        console.error(`[audio] handler for "${type}" failed`, e);
      }
    }
  }
}
