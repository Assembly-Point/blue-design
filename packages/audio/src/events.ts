/**
 * events.ts: a tiny event emitter used by the audio system
 * The engine, the music player and the narrator need to tell each other what happened, without depending on each other.
 * Emitter stores handlers by event name, so on("beat", fn) subscribes and emit("beat", detail) calls everyone listening.
 * on() returns an unsubscribe function, so a React effect can clean up by returning it.
 * Handlers receive their detail as unknown, so callers cast it to the shape they expect.
 * It is deliberately small (no wildcard, no async) because the audio path must stay fast and predictable.
 */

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
