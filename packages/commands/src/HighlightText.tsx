import { highlightRuns } from './fuzzy';

/** Renders text with the matched characters (from fuzzyMatch indices) emphasised in the accent colour. */
export function HighlightText({ text, indices }: { text: string; indices: number[] }) {
  return (
    <>
      {highlightRuns(text, indices).map(([chunk, on], i) =>
        on ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are positional
          <mark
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
