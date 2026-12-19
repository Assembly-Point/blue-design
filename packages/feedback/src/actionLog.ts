/**
 * actionLog.ts: remembers the last few things a person did, so an error report can say what led to it.
 *
 * Where it lives: packages/feedback. aiPrompt.ts prints the list in "Last user actions". An app makes
 * one log, feeds it with `record` (or with `watchClicks`) and passes `log.list()` to the report.
 *
 * What it gives you: createActionLog(limit) keeps the newest `limit` entries (10 by default), each as
 * "HH:MM:SS label" with the label cut to 120 characters and redacted. watchClicks(log) records every click
 * on a button, link, input or select, by its aria-label, text or id, and returns a function that stops it.
 *
 * Worth knowing: only the label of the control is stored, never the value of a field, so typing a
 * password is not logged. The clock is injectable so tests do not depend on the time.
 */
import { redactSecrets } from './redact';

const MAX_LABEL_LENGTH = 120;
const MAX_CONTROL_NAME_LENGTH = 40;

export interface ActionLog {
  /** Adds one action; the oldest entry drops when the log is full. */
  record(label: string): void;
  /** A copy of the entries, oldest first. */
  list(): string[];
  clear(): void;
}

/** A log of the newest `limit` actions. `now` is only for tests. */
export function createActionLog(limit = 10, now: () => Date = () => new Date()): ActionLog {
  const entries: string[] = [];
  return {
    record(label) {
      // toISOString is "YYYY-MM-DDTHH:MM:SS.mmmZ": characters 11 to 19 are the clock time.
      const clock = now().toISOString().slice(11, 19);
      entries.push(`${clock} ${redactSecrets(String(label).slice(0, MAX_LABEL_LENGTH))}`);
      if (entries.length > limit) entries.shift();
    },
    list: () => entries.slice(),
    clear() {
      entries.length = 0;
    },
  };
}

/** How a clicked control is named in the log: `click button "Save"`. */
export function describeControl(control: Element): string {
  const name = (control.getAttribute('aria-label') || control.textContent || control.id || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, MAX_CONTROL_NAME_LENGTH);
  return `click ${control.tagName.toLowerCase()} "${name}"`;
}

/** Records clicks on controls into `log` until the returned function is called. */
export function watchClicks(log: ActionLog, target: Document = document): () => void {
  const onClick = (event: Event) => {
    const clicked = event.target instanceof Element ? event.target : null;
    const control = clicked?.closest('button, a, [role="button"], input, select');
    if (control) log.record(describeControl(control));
  };
  // Capture phase, so a handler that stops propagation does not hide the click from the log.
  target.addEventListener('click', onClick, true);
  return () => target.removeEventListener('click', onClick, true);
}
