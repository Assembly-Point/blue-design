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
  const lines = [
    `Error: ${err.name}: ${err.message}`,
    `Route: ${route}`,
    `Build: ${ctx.build ?? 'unknown'}`,
    `User agent: ${ua}`,
  ];
  if (err.stack) lines.push('', 'Stack:', err.stack);
  return lines.join('\n');
}
