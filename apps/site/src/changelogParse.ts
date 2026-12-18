/**
 * changelogParse.ts: turns CHANGELOG.md into entries the /changelog page can list.
 *
 * Where it lives: apps/site/src, read by Changelog.tsx. The file is the single source (CHANGELOG.md at the repo root).
 * Format: each entry is a "- English line", optionally followed by an indented "  fr: French line".
 * An optional "## YYYY-MM-DD" heading dates the entries under it. Anything else is ignored.
 * Gotcha: an entry without a French line shows its English text in French too, never an empty line.
 */

export type ChangelogEntry = { en: string; fr: string; date?: string };

export function parseChangelog(raw: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let date: string | undefined;
  let last: ChangelogEntry | undefined;
  for (const line of raw.split(/\r?\n/)) {
    const heading = /^##\s+(\d{4}-\d{2}-\d{2})\b/.exec(line);
    if (heading) {
      date = heading[1];
      last = undefined;
      continue;
    }
    const item = /^- (.+)$/.exec(line);
    if (item) {
      last = { en: (item[1] as string).trim(), fr: (item[1] as string).trim(), date };
      entries.push(last);
      continue;
    }
    const fr = /^\s+fr:\s*(.+)$/.exec(line);
    if (fr && last) last.fr = (fr[1] as string).trim();
  }
  return entries;
}
