import { cn } from '@blue-design/ui';
import { useMemo, useRef, useState } from 'react';
import { useDemosT } from './catalog.demos';
import { outline } from './workModel';

// Docs-like editor: a Markdown-like text on the left, its outline on the right.
// Picking a heading selects that line in the editor. Stacks on phones: outline above the text.
// Text is kept in this page's memory only.

// Sample document text (data, not chrome): stays French on purpose.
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
  const t = useDemosT();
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
        <h1 className="text-xl font-semibold">{t('Demo.Docs.Title')}</h1>
        <span className="text-xs opacity-60">
          {t('Demo.Docs.Sample.Label')} · {t('Demo.Docs.Words.Count', { count: words })}
        </span>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <nav aria-label={t('Demo.Docs.Outline.Title')} className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold opacity-80">{t('Demo.Docs.Outline.Title')}</h2>
          {headings.length === 0 ? (
            <p className="text-sm opacity-70">{t('Demo.Docs.Outline.Empty')}</p>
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
          aria-label={t('Demo.Docs.Body.Label')}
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
