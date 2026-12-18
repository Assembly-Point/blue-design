/**
 * templates/code-hosting.ts: a starter page laid out like the repository list of a code hosting site.
 *
 * Where it lives: apps/builder/src/templates, offered by index.ts.
 * Problem: a designer who wants a repository page would otherwise rebuild the header, search field,
 * tabs and list by hand every time.
 * What it does: returns a Project made only of existing elements (box, stack, text, input, button,
 * icon), so every node stays editable and exports to plain HTML with no new component.
 * Gotcha: the text is translated when the page is built, so the picker passes its translator. The
 * repository names are invented placeholders, not a copy of any real site.
 */
import type { MsgKey } from '../catalog';
import { type BNode, emptyProject, makeNode, type Project } from '../model';
import type { Translate } from './index';

const stack = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('stack', props),
  children,
});

const box = (props: Record<string, unknown>, children: BNode[]): BNode => ({
  ...makeNode('box', props),
  children,
});

const text = (t: Translate, key: MsgKey, props: Record<string, unknown> = {}): BNode =>
  makeNode('text', { text: t(key), ...props });

/** A repository row: a name on the left and a short note on the right. */
const repo = (name: string, t: Translate, note: MsgKey): BNode =>
  box({ as: 'div', padding: 12, radius: 0, background: 'none', border: false }, [
    stack({ direction: 'row', align: 'center', justify: 'space-between', gap: 12, wrap: true }, [
      makeNode('text', { text: name, as: 'span', weight: '600' }),
      text(t, note, { as: 'span', size: 'sm', tone: 'mute' }),
    ]),
  ]);

export function codeHostingTemplate(t: Translate): Project {
  const header = box({ as: 'header', padding: 16, radius: 0, background: 'panel', border: false }, [
    stack({ direction: 'row', align: 'center', justify: 'space-between', gap: 12, wrap: true }, [
      stack({ direction: 'row', align: 'center', gap: 10 }, [
        makeNode('icon', { name: 'star', size: 24, tone: 'acc', label: '' }),
        text(t, 'Builder.Templates.CodeHosting.Header', { as: 'h2', size: 'lg', weight: '600' }),
      ]),
      stack({ direction: 'row', align: 'center', gap: 8, wrap: true }, [
        makeNode('input', {
          label: t('Builder.Templates.CodeHosting.Search.Label'),
          name: 'q',
          type: 'search',
          placeholder: t('Builder.Templates.CodeHosting.Search.Placeholder'),
        }),
        makeNode('button', {
          label: t('Builder.Templates.CodeHosting.New.Label'),
          variant: 'primary',
          icon: 'plus',
          href: '',
        }),
      ]),
    ]),
  ]);

  const tabs = stack({ direction: 'row', gap: 4, wrap: true }, [
    makeNode('button', {
      label: t('Builder.Templates.CodeHosting.Tab.Overview'),
      variant: 'ghost',
      icon: 'none',
      href: '',
    }),
    makeNode('button', {
      label: t('Builder.Templates.CodeHosting.Tab.Repos'),
      variant: 'ghost',
      icon: 'none',
      href: '',
    }),
    makeNode('button', {
      label: t('Builder.Templates.CodeHosting.Tab.Settings'),
      variant: 'ghost',
      icon: 'settings',
      href: '',
    }),
  ]);

  const list = box({ as: 'section', padding: 0, radius: 10, background: 'panel', border: true }, [
    repo('atelier-web', t, 'Builder.Templates.CodeHosting.Repo.One.Note'),
    repo('bibliotheque', t, 'Builder.Templates.CodeHosting.Repo.Two.Note'),
    repo('notes-cours', t, 'Builder.Templates.CodeHosting.Repo.Three.Note'),
  ]);

  /** Folder and file names are data, so they are not translated; the labels around them are. */
  const files = box(
    { as: 'section', padding: 12, radius: 10, background: 'panel', border: true, width: '280px' },
    [
      stack({ direction: 'column', gap: 6 }, [
        text(t, 'Builder.Templates.CodeHosting.Files.Title', {
          as: 'h3',
          size: 'md',
          weight: '600',
        }),
        ...['src/', 'public/', 'docs/', 'package.json', 'README.md'].map((name) =>
          makeNode('text', { text: name, as: 'span', size: 'sm', tone: 'mute' }),
        ),
      ]),
    ],
  );

  const readme = box(
    { as: 'article', padding: 16, radius: 10, background: 'panel', border: true },
    [
      stack({ direction: 'column', gap: 8 }, [
        text(t, 'Builder.Templates.CodeHosting.Readme.Title', {
          as: 'h3',
          size: 'md',
          weight: '600',
        }),
        text(t, 'Builder.Templates.CodeHosting.Readme.Body', { as: 'p', size: 'sm' }),
      ]),
    ],
  );

  const overview = stack({ direction: 'row', align: 'flex-start', gap: 16, wrap: true }, [
    files,
    readme,
  ]);

  const body = stack({ direction: 'column', gap: 16, padding: 24 }, [
    tabs,
    list,
    overview,
    text(t, 'Builder.Templates.CodeHosting.Footer', { as: 'p', size: 'sm', tone: 'mute' }),
  ]);

  return {
    ...emptyProject(),
    name: t('Builder.Templates.CodeHosting.Name'),
    root: [header, body],
  };
}
