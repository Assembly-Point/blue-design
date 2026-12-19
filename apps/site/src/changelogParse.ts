/**
 * changelogParse.ts: turns CHANGELOG.md into entries the /changelog page can list.
 *
 * Where it lives: apps/site/src, read by Changelog.tsx. The file is the single source (CHANGELOG.md at the repo root).
 * Format: each entry is a "- English line", optionally followed by an indented "  fr: French line".
 * An optional "## YYYY-MM-DD" heading dates the entries under it. Anything else is ignored.
 * Repeats: many branches add lines at the top at once, and git's union merge can keep the same entry twice. Only
 * the first copy is listed.
 * Gotcha: an entry without a French line shows its English text in French too, never an empty line.
 */

export type ChangelogEntry = { en: string; fr: string; date?: string };

export function parseChangelog(raw: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let date: string | undefined;
  let last: ChangelogEntry | undefined;
  const seen = new Set<string>();
  for (const line of raw.split(/\r?\n/)) {
    const heading = /^##\s+(\d{4}-\d{2}-\d{2})\b/.exec(line);
    if (heading) {
      date = heading[1];
      last = undefined;
      continue;
    }
    const item = /^- (.+)$/.exec(line);
    if (item) {
      const en = (item[1] as string).trim();
      // A repeat also drops its French line, so `last` is cleared.
      if (seen.has(en)) {
        last = undefined;
        continue;
      }
      seen.add(en);
      last = { en, fr: en, date };
      entries.push(last);
      continue;
    }
    const fr = /^\s+fr:\s*(.+)$/.exec(line);
    if (fr && last) last.fr = (fr[1] as string).trim();
  }
  return entries;
}
