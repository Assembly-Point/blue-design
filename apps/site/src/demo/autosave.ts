/**
 * autosave.ts: saves the demo list shortly after the last change (debounced)
 *
 * Context: the person should never have to press save. Each edit restarts a short timer, and when the
 * edits stop the list is saved to every target. Until that save completes, the page knows it is dirty,
 * so a reload can ask before losing the work.
 * What it implements: createAutosave() subscribes to a store, marks the work dirty on each change, and
 * calls save() once the changes have been quiet for delayMs. dispose() stops it and drops any pending save.
 * Gotcha: a save that is still pending when the page closes is lost, so the unsaved guard covers that case.
 */
export interface AutosaveOptions {
  subscribe: (listener: () => void) => () => void;
  save: () => Promise<void>;
  delayMs: number;
  /** Called on every change, before the timer restarts. */
  onDirty?: () => void;
}

export interface Autosave {
  dispose(): void;
}

export function createAutosave(opts: AutosaveOptions): Autosave {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = opts.subscribe(() => {
    opts.onDirty?.();
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      void opts.save();
    }, opts.delayMs);
  });
  return {
    dispose() {
      clearTimeout(timer);
      unsubscribe();
    },
  };
}
