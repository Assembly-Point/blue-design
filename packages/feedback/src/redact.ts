/**
 * redact.ts: removes secrets and personal data from text before it leaves the app.
 *
 * Where it lives: packages/feedback. errorReport.ts and aiPrompt.ts run every message, stack trace and
 * URL through it, and apps can call it before they log or send any free text.
 *
 * What it gives you: redactSecrets(text) replaces private keys, bearer and basic credentials, JSON web
 * tokens, well-known API key shapes, `name=value` pairs whose name looks secret, email addresses and any
 * long opaque string with a placeholder such as [redacted token]. safeUrl(url) keeps the path and the
 * names of the query parameters and drops their values.
 *
 * Worth knowing: it is a safety net, not a guarantee. It works on shapes, so a short password in plain
 * prose is not found. The rules run in order, most specific first, so a token is named as a token rather
 * than swallowed by the generic long-string rule at the end. Ported from the Assembly Point site's
 * error-report.js, which had it first.
 */

/** One rule: what to find and what to put in its place (`$1` keeps a captured prefix). */
const REDACTION_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[redacted key]'],
  // "Authorization: Bearer abc..." and "Basic dXNlcjpwYXNz": keep the scheme, drop the credential.
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, '$1 [redacted]'],
  // JSON web token: header.payload[.signature], each part base64url, the header always starts with "eyJ".
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(\.[A-Za-z0-9_-]*)?/g, '[redacted token]'],
  // Prefixes of GitHub, OpenAI-style, Google and Slack keys.
  [
    /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|xox[abpr]-[A-Za-z0-9-]{10,})/g,
    '[redacted token]',
  ],
  // `token=abc`, `"password": "abc"`, `api_key: abc`: the name decides, so short values are caught too.
  [
    /(["']?\b[\w-]*(?:token|secret|password|passwd|pwd|api[-_]?key|apikey|authorization|credential|cookie|session|code)[\w-]*["']?\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,;&"'}]+)/gi,
    '$1[redacted]',
  ],
  [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[redacted email]'],
  // Last resort: a 32+ character run of key-like characters is almost never prose.
  [/\b[A-Za-z0-9_-]{32,}\b/g, '[redacted]'],
];

/** The text with every secret-looking part replaced. Null and undefined become an empty string. */
export function redactSecrets(text: unknown): string {
  let output = String(text ?? '');
  for (const [pattern, replacement] of REDACTION_RULES) {
    output = output.replace(pattern, replacement);
  }
  return output;
}

/**
 * A URL that is safe to show: origin and path stay, query values go (`?a=1&b=2` becomes
 * `?a=[redacted]&b=[redacted]`). A relative path stays relative. Anything that is not a URL is redacted
 * as plain text.
 */
export function safeUrl(url: string): string {
  try {
    // The placeholder host lets the parser accept a relative path; it is removed again below.
    const parsed = new URL(url, 'http://relative.invalid');
    const isRelative = parsed.hostname === 'relative.invalid';
    const query = [...parsed.searchParams.keys()].map((name) => `${name}=[redacted]`).join('&');
    const base = isRelative ? parsed.pathname : parsed.origin + parsed.pathname;
    return redactSecrets(base + (query ? `?${query}` : ''));
  } catch {
    return redactSecrets(url);
  }
}
