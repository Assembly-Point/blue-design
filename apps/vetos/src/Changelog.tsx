/**
 * Changelog.tsx: the "what changed" view inside Vetos, a readable list of the project's changelog.
 *
 * Where it lives: apps/vetos/src, one of the four views of App.tsx, opened from the toolbar.
 * Problem: a reviewer deciding on variants needs to know what changed recently, without leaving
 * the page or opening the repository.
 * What it does: parseChangelog turns CHANGELOG.md into days of entries (an English line with its
 * French line under it), and Changelog shows them in the language the reviewer picked.
 * Gotcha: the parser expects the exact format `## date`, then `- line` and an indented `fr:` line,
 * so keep to that format when writing entries.
 */
import { History } from 'lucide-react';
import raw from '../../../CHANGELOG.md?raw';
import type { Lang } from './i18n';

interface Day {
  date: string;
  items: { en: string; fr: string }[];
}

/** CHANGELOG.md: `## date`, then `- English line` followed by an indented `fr: ...` line. */
export function parseChangelog(text: string): Day[] {
  const days: Day[] = [];
  for (const line of text.split(/\r?\n/)) {
    const day = /^##\s+(.+)/.exec(line);
    if (day?.[1]) days.push({ date: day[1].trim(), items: [] });
    else if (line.startsWith('- ')) days.at(-1)?.items.push({ en: line.slice(2).trim(), fr: '' });
    else if (/^\s+fr:\s*/.test(line)) {
      const last = days.at(-1)?.items.at(-1);
      if (last) last.fr = line.replace(/^\s+fr:\s*/, '').trim();
    }
  }
  return days.filter((d) => d.items.length);
}

const DAYS = parseChangelog(raw);

export function Changelog({ lang }: { lang: Lang }) {
  return (
    <section className="v-changelog" aria-label="Changelog">
      {DAYS.map((d) => (
        <article key={d.date}>
          <h2>
            <History size={16} aria-hidden="true" />
            {d.date}
          </h2>
          <ul>
            {d.items.map((i) => (
              <li key={i.en}>{lang === 'fr' && i.fr ? i.fr : i.en}</li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
