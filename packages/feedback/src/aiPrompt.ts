/**
 * aiPrompt.ts: builds a ready-to-paste prompt that asks an AI assistant to find and fix an error.
 *
 * Where it lives: packages/feedback, next to errorReport.ts. Use buildErrorReport for a short technical
 * report; use buildAiPrompt when the person should get something to paste into a chat as it is.
 *
 * What it gives you: buildAiPrompt(error, options) returns plain text with what the person was doing, what
 * they expected, what happened, the error (name, message, code, HTTP status, request URL, response body,
 * the first 25 stack lines), the context (time, screen, version and build, browser, last actions) and a
 * closing line saying secrets were removed.
 *
 * Worth knowing: every free-text part goes through redactSecrets, and URLs through safeUrl, so a token in a
 * message or a query string never reaches the prompt. Ported from the Assembly Point site, whose prompt
 * this is; `now`, `env` and `screen` are options so tests do not depend on the browser.
 */
import { redactSecrets, safeUrl } from './redact';

export interface AiPromptOptions {
  /** App name used in the first sentence. */
  app?: string;
  /** What the person was doing, in their words. */
  doing?: string;
  /** What they expected to happen. */
  expected?: string;
  /** Likely source file or endpoint. */
  file?: string;
  status?: number;
  url?: string;
  responseBody?: string;
  version?: string;
  build?: string;
  /** Browser and OS; defaults to the user agent. */
  env?: string;
  /** Page path; defaults to the current location (path and query names only). */
  screen?: string;
  now?: Date | number | string;
  /** Last user actions, oldest first (see actionLog.ts). */
  actions?: readonly string[];
}

/** What an error object may carry beyond name, message and stack. */
interface ErrorLike {
  name?: string;
  message?: string;
  stack?: string;
  code?: string | number;
  status?: number;
  url?: string;
  responseBody?: string;
}

const MAX_STACK_LINES = 25;
const MAX_RESPONSE_BODY_LENGTH = 1000;

/** The current page as a path plus the names (not the values) of its query parameters. */
function currentScreen(): string {
  if (typeof location === 'undefined') return 'unknown';
  const names = [...new URLSearchParams(location.search).keys()].join('&');
  return location.pathname + (names ? `?${names}` : '');
}

/** The prompt text. The error may be an Error, an error-like object or any value. */
export function buildAiPrompt(error: unknown, options: AiPromptOptions = {}): string {
  const err: ErrorLike =
    error && typeof error === 'object' ? (error as ErrorLike) : { message: String(error) };
  const message = redactSecrets(err.message || String(error));
  const version = options.version || 'unknown version';
  const status = options.status ?? err.status;
  const requestUrl = options.url || err.url;
  const responseBody = options.responseBody || err.responseBody;
  const actions = options.actions ?? [];
  const when = options.now === undefined ? new Date() : new Date(options.now);
  const userAgent = typeof navigator === 'undefined' ? 'unknown' : navigator.userAgent;

  const lines: string[] = [
    `This error happened in ${options.app ?? 'the app'} ${version}. Find the cause and fix it.`,
    '',
    'What the user was doing:',
    options.doing ? redactSecrets(options.doing) : '(not recorded)',
    'What they expected:',
    options.expected ? redactSecrets(options.expected) : 'The action to complete without an error.',
    'What happened instead:',
    message,
    '',
    'Error:',
    `- Name: ${err.name || 'Error'}`,
    `- Message: ${message}`,
  ];
  if (err.code !== undefined) lines.push(`- Code: ${redactSecrets(err.code)}`);
  if (status !== undefined) lines.push(`- HTTP status: ${status}`);
  if (requestUrl) lines.push(`- Request URL: ${safeUrl(requestUrl)}`);
  if (responseBody) {
    lines.push(
      `- Response body: ${redactSecrets(responseBody.slice(0, MAX_RESPONSE_BODY_LENGTH))}`,
    );
  }
  if (err.stack) {
    const stack = redactSecrets(err.stack).split('\n').slice(0, MAX_STACK_LINES);
    lines.push('- Stack trace:', ...stack.map((line) => `    ${line}`));
  }
  lines.push(
    '',
    'Context:',
    `- Time: ${when.toISOString()}`,
    `- Screen: ${redactSecrets(options.screen ?? currentScreen())}`,
    `- App version and build: ${version}${options.build ? `, build ${options.build}` : ''}`,
    `- Browser and OS: ${redactSecrets(options.env ?? userAgent)}`,
    '- Last user actions:',
    ...(actions.length
      ? actions.map((action, index) => `    ${index + 1}. ${action}`)
      : ['    (none recorded)']),
  );
  if (options.file) lines.push('', `Likely file or endpoint: ${redactSecrets(options.file)}`);
  lines.push('', 'Secrets, tokens, passwords and personal data were removed from this report.');
  return lines.join('\n');
}
