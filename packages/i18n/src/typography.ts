/**
 * typography.ts: applies Quebec French typography rules to French text
 *
 * Context: Blue Design is written in Quebec French first, and French has spacing rules that a
 * plain string does not follow: a space before the colon, guillemets with spaces inside, and
 * typographic apostrophes. Without this step every French string would look slightly wrong to
 * a native reader, so the formatter runs it automatically for fr text (see format.ts).
 * What it implements: frTypography(text) rewrites a template with four rules: a non-breaking
 * space before ":", no space before "?", "!" or ";", a non-breaking space inside « and », and a
 * curly apostrophe between two letters.
 * Gotcha: it runs on the template, before the values are inserted, so a user's own text
 * (a name, a typed comment) is never rewritten.
 */
const NBSP = ' ';

/**
 * Quebec French typography. Applied to the template, before values are interpolated,
 * so user data is never rewritten.
 * - non-breaking space before a colon
 * - no space before ? ! ;
 * - non-breaking space inside guillemets
 * - typographic apostrophe
 */
export function frTypography(text: string): string {
  return text
    .replace(/[   ]+([?!;])/g, '$1')
    .replace(/ +:/g, `${NBSP}:`)
    .replace(/«[   ]*/g, `«${NBSP}`)
    .replace(/[   ]*»/g, `${NBSP}»`)
    .replace(/(\p{L})'(\p{L})/gu, '$1’$2');
}
