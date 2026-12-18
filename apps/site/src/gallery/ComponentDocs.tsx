/**
 * ComponentDocs.tsx: the documentation of every design-system component, each one with a live example.
 *
 * Where it lives: apps/site/src/gallery, the body of the Components page.
 * Problem: the system must be documented and shown in action at once, and the design lens links every
 * component of every page to a section of this page.
 * What it does: a jump list of the packages, then per package the notes every component of it shares (states,
 * keyboard, mobile, theming), then one DocSection per component. Sections are
 * anchored by their lowercase-hyphen name, and a hash in the address scrolls to its section (also after a
 * client-side navigation from the lens).
 * Gotcha: the hash is read from the router, not from window.location, so a link from the lens works without a reload.
 */
import { usePagesT } from '../catalog.pages';
import { L } from '../farm/domain';
import { useLang } from '../useLang';
import { DocFacts } from './DocFacts';
import { DocSection } from './DocSection';
import { DOCS, GROUPS } from './registry';
import type { GroupId } from './types';
import { useHashScroll } from './useHashScroll';

const NOTE_KEYS = ['States', 'Keyboard', 'Mobile', 'Theming'] as const;

const GROUP_KEYS = {
  ui: ['Site.Gallery.Group.Ui.Title', 'Site.Gallery.Group.Ui.Description'],
  data: ['Site.Gallery.Group.Data.Title', 'Site.Gallery.Group.Data.Description'],
  charts: ['Site.Gallery.Group.Charts.Title', 'Site.Gallery.Group.Charts.Description'],
  commands: ['Site.Gallery.Group.Commands.Title', 'Site.Gallery.Group.Commands.Description'],
  feedback: ['Site.Gallery.Group.Feedback.Title', 'Site.Gallery.Group.Feedback.Description'],
  three: ['Site.Gallery.Group.Three.Title', 'Site.Gallery.Group.Three.Description'],
  shell: ['Site.Gallery.Group.Shell.Title', 'Site.Gallery.Group.Shell.Description'],
} as const satisfies Record<GroupId, readonly [string, string]>;

const GROUP_NAMES = {
  ui: 'Ui',
  data: 'Data',
  charts: 'Charts',
  commands: 'Commands',
  feedback: 'Feedback',
  three: 'Three',
  shell: 'Shell',
} as const satisfies Record<GroupId, string>;

export function ComponentDocs() {
  const t = usePagesT();
  const lang = useLang();
  useHashScroll();
  return (
    <>
      <nav aria-label={t('Site.Gallery.Index.Title')} className="mb-2">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {GROUPS.map((g) => (
            <li key={g.id}>
              <a
                className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-sm text-fg no-underline hover:border-acc hover:text-acc"
                href={`#group-${g.id}`}
              >
                {t(GROUP_KEYS[g.id][0])}
                <span className="text-xs text-mute">
                  {DOCS.filter((d) => d.group === g.id).length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {GROUPS.map((g) => {
        const docs = DOCS.filter((d) => d.group === g.id);
        if (!docs.length) return null;
        return (
          <section
            key={g.id}
            id={`group-${g.id}`}
            aria-labelledby={`group-${g.id}-title`}
            className="ds-doc mt-10"
          >
            <h2 id={`group-${g.id}-title`} className="m-0 text-xl font-semibold">
              {t(GROUP_KEYS[g.id][0])}{' '}
              <code className="text-sm font-normal text-mute">{g.pkg}</code>
            </h2>
            <p className="m-0 mt-1 max-w-[48rem] text-mute">{t(GROUP_KEYS[g.id][1])}</p>
            <dl
              aria-label={t('Site.Gallery.Notes.Group.Title')}
              className="m-0 mb-4 mt-3 grid max-w-[48rem] gap-x-3 gap-y-1 text-sm sm:grid-cols-[6rem_1fr]"
            >
              {NOTE_KEYS.map((n) => (
                <div key={n} className="contents">
                  <dt className="text-mute">{t(`Site.Gallery.Notes.${n}.Label`)}</dt>
                  <dd className="m-0">{t(`Site.Gallery.Group.${GROUP_NAMES[g.id]}.${n}`)}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-8">
              {docs.map((d) => (
                <DocSection
                  key={d.name}
                  name={d.name}
                  aliases={d.aliases}
                  origin={g.pkg}
                  what={L(d.what, lang)}
                  use={d.use ? L(d.use, lang) : undefined}
                  where={L(d.where, lang)}
                  appHref={d.app}
                  wide={d.wide}
                  facts={<DocFacts doc={d} />}
                >
                  <d.Demo />
                </DocSection>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
