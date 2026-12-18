/**
 * Changelog.tsx: the /changelog page, every change a person would notice, newest first.
 *
 * Where it lives: apps/site/src, the /changelog route. The footer version chip links here.
 * Problem: the version chip and the URL tree pointed at /changelog, but the page did not exist.
 * What it does: reads CHANGELOG.md (the one source, bundled at build time) and lists each entry in the
 * language of the page, with its date when the file gives one.
 * Gotcha: to add an entry, edit CHANGELOG.md; this page never keeps its own list.
 */

import type { ReactNode } from 'react';
import changelogRaw from '../../../CHANGELOG.md?raw';
import { parseChangelog } from './changelogParse';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const ENTRIES = parseChangelog(changelogRaw);

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

export function Changelog() {
  const t = useSiteT();
  const lang = useLang();
  return (
    <>
      <H1>{t('Site.Changelog.Title')}</H1>
      <p className="m-0 mb-6 max-w-[48rem] text-[1.0625rem] text-mute">
        {t('Site.Changelog.Description')}
      </p>
      {ENTRIES.length === 0 ? (
        <p className="text-mute">{t('Site.Changelog.Empty')}</p>
      ) : (
        <ul className="m-0 grid max-w-[48rem] list-none gap-3 p-0">
          {ENTRIES.map((e, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: the list is static and has no stable id
              key={i}
              className="flex flex-col gap-1 rounded-blue-design border border-line bg-panel p-4"
            >
              {e.date && (
                <time className="text-sm text-mute" dateTime={e.date}>
                  {e.date}
                </time>
              )}
              <span>{lang === 'fr' ? e.fr : e.en}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
