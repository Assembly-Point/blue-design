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
