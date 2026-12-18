/**
 * blog-body.ts: turns a post's list of paragraphs into blocks to draw (paragraphs and bullet lists).
 *
 * Where it lives: apps/site/src, used by BlogPost.tsx.
 * Problem: release notes read better as a list ("New: ...", "Fixed: ..."), but a post body is a plain
 * list of strings, shared with the RSS feed and the markdown posts.
 * What it does: a line that starts with "- " is a list item; consecutive items form one list.
 * Gotcha: a "- " in the middle of a paragraph is left alone, only the start of the line counts.
 */

export type BodyBlock = { kind: 'p'; text: string } | { kind: 'ul'; items: string[] };

const BULLET = /^-\s+/;

/** An ISO post date written for the reader: "12 novembre 2026" or "November 12, 2026". Noon UTC keeps the day stable in every time zone. */
export function formatPostDate(iso: string, lang: 'fr' | 'en'): string {
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function groupBody(body: readonly string[]): BodyBlock[] {
  const out: BodyBlock[] = [];
  for (const line of body) {
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, '');
      const last = out[out.length - 1];
      if (last?.kind === 'ul') last.items.push(item);
      else out.push({ kind: 'ul', items: [item] });
    } else {
      out.push({ kind: 'p', text: line });
    }
  }
  return out;
}
