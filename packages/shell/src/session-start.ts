/**
 * session-start.ts: remembers whether this tab already started, so the splash runs only on a cold start.
 *
 * Context: a reload or a return to a tab in the same session is a warm start; the app is already
 * known to load fast, so the splash would only flash. The mark lives in sessionStorage, so a new tab
 * or a new browser session is cold again.
 */
import { sessionAdapter } from '@blue-design/core/storage';

const STARTED_KEY = 'apds.shell.started';

/** True when this tab has already shown the app once in this session. */
export function isWarmStart(): boolean {
  return sessionAdapter().getItem(STARTED_KEY) !== null;
}

export function markStarted(): void {
  sessionAdapter().setItem(STARTED_KEY, '1');
}
