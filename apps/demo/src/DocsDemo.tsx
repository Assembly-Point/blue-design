import { createI18n, defineMessages } from '@apds/i18n';
import { cn } from '@apds/ui';
import { useMemo, useRef, useState } from 'react';
import { outline } from './workModel';

// Docs-like editor: a Markdown-like text on the left, its outline on the right.
// Picking a heading selects that line in the editor. Stacks on phones: outline above the text.
// Text is kept in this page's memory only.

const messages = defineMessages(
  {
    title: 'Document',
    outline: 'Plan',
    noOutline: 'Ajoutez un titre avec # pour créer le plan.',
    body: 'Texte du document',
    words: '{count} mots',
    sample: 'Données d’exemple',
  },
  {
    title: 'Document',
    outline: 'Outline',
    noOutline: 'Add a heading with # to build the outline.',
    body: 'Document text',
    words: '{count} words',
    sample: 'Sample data',
  },
);

const { useT } = createI18n(messages);

const SEED = `# Plan de lancement
Ce document décrit le lancement de la nouvelle version.

## Objectifs
Mode économie, barres de défilement thématisées et aperçus de lien.

## Calendrier
Les équipes valident la semaine du 5 janvier.

### Risques
Les appareils faibles doivent rester fluides.
`;

/** Character offset where a 0-based line starts. */
function lineOffset(text: string, line: number): number {
  return text.split('\n').slice(0, line).join('\n').length + (line > 0 ? 1 : 0);
}

export function DocsDemo() {
  const t = useT();
  const [text, setText] = useState(SEED);
  const editor = useRef<HTMLTextAreaElement>(null);
  const headings = useMemo(() => outline(text), [text]);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean).length, [text]);

  const jump = (line: number) => {
    const el = editor.current;
    if (!el) return;
    const start = lineOffset(text, line);
    const end = start + (text.split('\n')[line]?.length ?? 0);
    el.focus();
    el.setSelectionRange(start, end);
  };

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('title')}</h1>
        <span className="text-xs opacity-60">
          {t('sample')} · {t('words', { count: words })}
        </span>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <nav aria-label={t('outline')} className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold opacity-80">{t('outline')}</h2>
          {headings.length === 0 ? (
            <p className="text-sm opacity-70">{t('noOutline')}</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {headings.map((h) => (
                <li key={h.line}>
                  <button
                    type="button"
                    onClick={() => jump(h.line)}
                    style={{ paddingLeft: `${(h.level - 1) * 0.75 + 0.5}rem` }}
                    className={cn(
                      'w-full truncate rounded py-1 pr-2 text-left text-sm hover:bg-current/5',
                      h.level === 1 && 'font-semibold',
                    )}
                  >
                    {h.text}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>

        <textarea
          ref={editor}
          aria-label={t('body')}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={16}
          spellCheck
          className="min-h-72 w-full resize-y rounded-lg border border-current/10 bg-transparent p-3 font-sans leading-relaxed"
        />
      </div>
    </section>
  );
}
