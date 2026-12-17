/**
 * HighlightText.tsx: draws a search result with the matched letters emphasised
 *
 * Context: when a person types "sav" in the palette and sees "Sauvegarder", the matched letters
 * should stand out so the match is obvious at a glance. Every list that shows fuzzy results uses
 * this one component, so the emphasis looks the same in the palette, the search box and the lists.
 * What it implements: HighlightText takes the text and the matched character indices from
 * fuzzyMatch() (see fuzzy.ts), splits the text into runs (matched or not) with highlightRuns(), and
 * renders the matched runs in bold, in the accent colour, through a mark element.
 * Gotcha: the indices must come from the same match as the text, or the emphasis lands on the
 * wrong letters.
 */
import { highlightRuns } from './fuzzy';

/** Renders text with the matched characters (from fuzzyMatch indices) emphasised in the accent colour. */
export function HighlightText({ text, indices }: { text: string; indices: number[] }) {
  return (
    <>
      {highlightRuns(text, indices).map(([chunk, on], i) =>
        on ? (
          <mark
            // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional
            key={i}
            style={{
              background: 'transparent',
              color: 'var(--ap-accent)',
              fontWeight: 700,
            }}
          >
            {chunk}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional
          <span key={i}>{chunk}</span>
        ),
      )}
    </>
  );
}
