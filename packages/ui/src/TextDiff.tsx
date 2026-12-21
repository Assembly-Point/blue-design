/**
 * TextDiff.tsx: shows what changed between two texts, word by word.
 *
 * Where it lives: packages/ui, imported from @blue-design/ui. Ported from vvd-youtube-descriptions
 * (where it compares a video title or description before and after a correction). The comparison
 * itself lives in the diff model file next to this one, which has no React in it.
 *
 * What it gives you:
 * - Split (default): the before text and the after text in two panes, side by side from md up and
 *   stacked on phones. Removed words are struck through in the first, added words underlined in the
 *   second.
 * - Inline: one text with removed and added words in place, for narrow spots.
 * - A one-line summary under the panes ("2 removed, 3 added", from your labels), and a quiet
 *   "no change" line when the texts match.
 * Pass labels for every visible and spoken word; the component has no language of its own.
 *
 * Worth knowing: colour is never the only signal. Removed words are struck through and added words
 * underlined, they sit in <del> and <ins>, and each run starts with a visually hidden "Removed" or
 * "Added" so a screen reader hears where the change is. Text is rendered as React text, never as
 * HTML, so a title with "<b>" in it shows as typed. Line breaks are kept (whitespace-pre-wrap).
 */
import type { ReactNode } from 'react';
import { cn } from './cn';
import { type DiffKind, type DiffOptions, type DiffSegment, diffWords } from './word-diff-model';

export interface TextDiffLabels {
  /** Title of the first pane, for example "On YouTube now". */
  before: string;
  /** Title of the second pane, for example "After publishing". */
  after: string;
  /** Spoken before each removed run, for example "Removed". */
  removed: string;
  /** Spoken before each added run, for example "Added". */
  added: string;
  /** Summary line from the counts, for example (r, a) => `${r} removed, ${a} added`. */
  summary: (removed: number, added: number) => string;
  /** Shown instead of the summary when nothing differs. */
  unchanged: string;
}

export interface TextDiffProps extends DiffOptions {
  before: string;
  after: string;
  labels: TextDiffLabels;
  /** Two panes (default) or one merged text. */
  mode?: 'split' | 'inline';
  className?: string;
}

const MARK: Record<Exclude<DiffKind, 'same'>, string> = {
  del: 'bg-diff-del line-through decoration-bad decoration-2',
  add: 'bg-diff-add underline decoration-ok decoration-2 underline-offset-2',
};

interface Run {
  kind: DiffKind;
  words: string[];
}

/** Groups neighbouring words of one kind into a run; a line break ends the run and is kept. */
function toRuns(segments: DiffSegment[]): (Run | '\n')[] {
  const out: (Run | '\n')[] = [];
  for (const s of segments) {
    if (s.text === '\n') {
      out.push('\n');
      continue;
    }
    const last = out[out.length - 1];
    if (last && last !== '\n' && last.kind === s.kind) last.words.push(s.text);
    else out.push({ kind: s.kind, words: [s.text] });
  }
  return out;
}

function Segments({
  segments,
  labels,
}: {
  segments: DiffSegment[];
  labels: Pick<TextDiffLabels, 'removed' | 'added'>;
}) {
  const runs = toRuns(segments);
  const nodes: ReactNode[] = [];
  let atLineStart = true;
  runs.forEach((run, i) => {
    const key = `${i}-${run === '\n' ? 'br' : run.words[0]}`;
    if (run === '\n') {
      nodes.push('\n');
      atLineStart = true;
      return;
    }
    const gap = atLineStart ? '' : ' ';
    atLineStart = false;
    const text = run.words.join(' ');
    if (run.kind === 'same') {
      nodes.push(`${gap}${text}`);
      return;
    }
    const Tag = run.kind === 'del' ? 'del' : 'ins';
    nodes.push(
      gap,
      <Tag key={key} className={cn('rounded-sm px-0.5', MARK[run.kind])}>
        <span className="sr-only">{run.kind === 'del' ? labels.removed : labels.added}: </span>
        {text}
      </Tag>,
    );
  });
  return <>{nodes}</>;
}

const pane =
  'min-w-0 whitespace-pre-wrap break-words rounded-blue-design-sm border border-line bg-bg p-3 text-sm leading-relaxed';

export function TextDiff({
  before,
  after,
  labels,
  mode = 'split',
  exact,
  className,
}: TextDiffProps) {
  const diff = diffWords(before, after, { exact });
  const same = diff.removed === 0 && diff.added === 0;
  const summary = same ? labels.unchanged : labels.summary(diff.removed, diff.added);
  return (
    <figure className={cn('m-0 flex flex-col gap-2', className)}>
      {mode === 'inline' ? (
        <div className={pane}>
          <Segments segments={diff.merged} labels={labels} />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="text-xs font-semibold text-mute">{labels.before}</div>
            <div className={pane}>
              <Segments segments={diff.before} labels={labels} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="text-xs font-semibold text-mute">{labels.after}</div>
            <div className={pane}>
              <Segments segments={diff.after} labels={labels} />
            </div>
          </div>
        </div>
      )}
      <figcaption className="text-xs text-mute" aria-live="polite">
        {summary}
      </figcaption>
    </figure>
  );
}
