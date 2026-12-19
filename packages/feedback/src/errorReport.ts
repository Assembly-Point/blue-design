/**
 * errorReport.ts: turns an error into a text report a person can paste into an AI chat.
 *
 * Where it lives: packages/feedback. ErrorBlock.tsx uses it for its "Copy for AI" button, and
 * apps can call it from their own error handlers.
 *
 * What it gives you: buildErrorReport(error, { route, build, userAgent }) returns plain text
 * with the error message and stack, the page route (read from location when not given), the
 * build version and the browser user agent. Anything that is not an Error is turned into one.
 *
 * Worth knowing: the output is meant for people and AI tools, so it is plain text and short.
 * The message and the stack go through redactSecrets; the context you pass in is printed as given,
 * so do not put form data, tokens or personal details in it. For a prompt with what the person was
 * doing and their last actions, see aiPrompt.ts.
 */
import { redactSecrets } from './redact';

export interface ErrorContext {
  route?: string;
  build?: string;
  userAgent?: string;
}

/** Plain text a person can paste into an AI chat: error, route, build, user agent. */
export function buildErrorReport(error: unknown, ctx: ErrorContext = {}): string {
  const err = error instanceof Error ? error : new Error(String(error));
  const route =
    ctx.route ??
    (typeof location !== 'undefined' ? location.pathname + location.search : 'unknown');
  const ua = ctx.userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown');
  // The message and the stack often quote a URL or a request body, so secrets are removed from both.
  const lines = [
    `Error: ${err.name}: ${redactSecrets(err.message)}`,
    `Route: ${route}`,
    `Build: ${ctx.build ?? 'unknown'}`,
    `User agent: ${ua}`,
  ];
  if (err.stack) lines.push('', 'Stack:', redactSecrets(err.stack));
  return lines.join('\n');
}
