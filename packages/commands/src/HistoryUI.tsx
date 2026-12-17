/**
 * HistoryUI.tsx: the undo and redo controls and the history panels (timeline, split, scrub, diff)
 *
 * Context: APDS apps let people undo and redo, and show what changed. The rules (the past and
 * future stacks, the cap, the labelled steps) live in history.ts; this file is the React side that
 * draws them. The same state can be looked at in several ways, so there is one panel per view.
 * What it implements: useHistory(initial) is the hook an app calls. It gives the current state, a
 * set that records a labelled step, undo, redo, jump to a step, and the entries for a panel.
 * UndoToolbar shows the two buttons. TimelineHistoryPanel lists the steps, SplitHistoryPanel shows
 * the list beside the diff, ScrubHistoryPanel lets you move back through time, and DiffView shows
 * the line differences between two states.
 * Gotcha: the diff views compare the states as text (stringify), so they only make sense for
 * states that have a readable text form. Ctrl+Z and Ctrl+Y are ignored while typing in a field.
 */
import { GitCompare, History, Redo2, Undo2 } from 'lucide-react';
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createHistory,
  DEFAULT_CAP,
  diffLines,
  filterEntries,
  type HistoryEntry,
  type HistoryState,
  jumpTo,
  pushState,
  redo as redoFn,
  stringify,
  timeline,
  undo as undoFn,
} from './history';
import { type Lang, MSG, pick, useLang } from './i18n';
import { isEditable } from './shortcuts';
import { btnStyle, font, kbdStyle, panelStyle, T } from './tokens';

export interface UseHistory<T> {
  state: T;
  /** Records a whole new state with a label for the history panel. */
  set: (next: T, label: string) => void;
  undo: () => void;
  redo: () => void;
  jump: (id: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  history: HistoryState<T>;
  entries: HistoryEntry<T>[];
}

/** Undo/redo over whole states: past/future stacks, capped at 100 by default. */
export function useHistory<S>(
  initial: S,
  opts: { cap?: number; label?: string; eq?: (a: S, b: S) => boolean } = {},
): UseHistory<S> {
  const cap = opts.cap ?? DEFAULT_CAP;
  const [history, setH] = useState(() => createHistory(initial, opts.label ?? ''));
  const eq = opts.eq;
  const set = useCallback(
    (next: S, label: string) => setH((h) => pushState(h, next, label, cap, eq)),
    [cap, eq],
  );
  const undo = useCallback(() => setH(undoFn), []);
  const redo = useCallback(() => setH(redoFn), []);
  const jump = useCallback((id: number) => setH((h) => jumpTo(h, id)), []);

  // Ctrl+Z, Ctrl+Shift+Z and Ctrl+Y in capture phase, left alone inside text fields (they have their own undo).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isEditable(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'z') {
        e.preventDefault();
        setH(e.shiftKey ? redoFn : undoFn);
      } else if (k === 'y') {
        e.preventDefault();
        setH(redoFn);
      }
    };
    document.addEventListener('keydown', on, true);
    return () => document.removeEventListener('keydown', on, true);
  }, []);

  return {
    state: history.present.state,
    set,
    undo,
    redo,
    jump,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    history,
    entries: timeline(history),
  };
}

const iconBtn = (enabled: boolean): CSSProperties => ({
  ...btnStyle,
  width: 40,
  minHeight: 40,
  padding: 0,
  justifyContent: 'center',
  opacity: enabled ? 1 : 0.4,
  cursor: enabled ? 'pointer' : 'default',
});

export function UndoToolbar({
  h,
  lang: forced,
}: {
  h: Pick<UseHistory<unknown>, 'undo' | 'redo' | 'canUndo' | 'canRedo'>;
  lang?: Lang;
}) {
  const lang = useLang(forced);
  return (
    <div
      role="toolbar"
      aria-label={pick(MSG.history, lang)}
      style={{ display: 'inline-flex', gap: 6 }}
    >
      <button
        type="button"
        style={iconBtn(h.canUndo)}
        disabled={!h.canUndo}
        onClick={h.undo}
        aria-label={`${pick(MSG.undo, lang)} (Ctrl+Z)`}
        title={`${pick(MSG.undo, lang)} (Ctrl+Z)`}
      >
        <Undo2 size={18} aria-hidden />
      </button>
      <button
        type="button"
        style={iconBtn(h.canRedo)}
        disabled={!h.canRedo}
        onClick={h.redo}
        aria-label={`${pick(MSG.redo, lang)} (Ctrl+Shift+Z)`}
        title={`${pick(MSG.redo, lang)} (Ctrl+Shift+Z)`}
      >
        <Redo2 size={18} aria-hidden />
      </button>
    </div>
  );
}

export interface HistoryPanelProps<S> {
  h: UseHistory<S>;
  lang?: Lang;
}

const time = (at: number) =>
  new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

function Entry<S>({
  e,
  i,
  h,
  on,
  mark,
  onPick,
}: {
  e: HistoryEntry<S>;
  i: number;
  h: UseHistory<S>;
  on: boolean;
  mark?: string;
  onPick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={on ? 'step' : undefined}
      onClick={() => {
        h.jump(e.id);
        onPick?.();
      }}
      style={{
        ...font,
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        width: '100%',
        minHeight: 40,
        padding: '0 10px',
        border: 0,
        borderRadius: 6,
        textAlign: 'left',
        cursor: 'pointer',
        color: T.fg,
        background: on ? `color-mix(in srgb, ${T.acc} 25%, transparent)` : 'transparent',
      }}
    >
      <span style={{ ...kbdStyle, minWidth: 22, textAlign: 'center' }}>{i}</span>
      <span style={{ flex: 1 }}>{e.label || '-'}</span>
      {mark && <span style={{ color: T.acc, fontSize: 11 }}>{mark}</span>}
      <span style={{ color: T.mute, fontSize: 11 }}>{time(e.at)}</span>
    </button>
  );
}

function Header({ lang, children }: { lang: Lang; children?: React.ReactNode }) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <History size={18} aria-hidden />
      <h2 style={{ ...font, margin: 0, fontSize: 16, flex: 1 }}>{pick(MSG.history, lang)}</h2>
      {children}
    </header>
  );
}

/** Variant 1: timeline list. Click a row to jump; the "compare" toggle shows that step against the current state. */
export function TimelineHistoryPanel<S>({ h, lang: forced }: HistoryPanelProps<S>) {
  const lang = useLang(forced);
  const [cmp, setCmp] = useState<number | null>(null);
  const cur = h.history.present.id;
  const picked = h.entries.find((e) => e.id === cmp);
  const [text, setText] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const visible = useMemo(
    () =>
      filterEntries(h.entries, {
        text,
        from: from ? new Date(`${from}T00:00:00`).getTime() : undefined,
        to: to ? new Date(`${to}T23:59:59.999`).getTime() : undefined,
      }),
    [h.entries, text, from, to],
  );
  return (
    <section
      aria-label={pick(MSG.history, lang)}
      style={{ ...panelStyle, width: 'min(420px, 100%)', padding: 12 }}
    >
      <Header lang={lang}>
        <UndoToolbar h={h} lang={lang} />
      </Header>
      <div style={{ display: 'grid', gap: 6, gridTemplateColumns: '1fr', marginBottom: 8 }}>
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={pick(MSG.filterText, lang)}
          aria-label={pick(MSG.filterText, lang)}
          style={{ ...font, minHeight: 36, padding: '0 10px', borderRadius: 6, color: T.fg }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <label style={{ ...font, display: 'flex', gap: 4, alignItems: 'center', flex: 1 }}>
            <span style={{ color: T.mute, fontSize: 12 }}>{pick(MSG.dateFrom, lang)}</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label={pick(MSG.dateFrom, lang)}
              style={{ ...font, minHeight: 36, flex: 1, minWidth: 0, color: T.fg }}
            />
          </label>
          <label style={{ ...font, display: 'flex', gap: 4, alignItems: 'center', flex: 1 }}>
            <span style={{ color: T.mute, fontSize: 12 }}>{pick(MSG.dateTo, lang)}</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              aria-label={pick(MSG.dateTo, lang)}
              style={{ ...font, minHeight: 36, flex: 1, minWidth: 0, color: T.fg }}
            />
          </label>
        </div>
      </div>
      <div style={{ maxHeight: 260, overflow: 'auto' }}>
        {visible.length === 0 && (
          <p style={{ ...font, color: T.mute }}>{pick(MSG.noMatch, lang)}</p>
        )}
        {visible.map((e) => {
          const i = h.entries.indexOf(e);
          return (
            <div key={e.id} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <Entry
                  e={e}
                  i={i}
                  h={h}
                  on={e.id === cur}
                  mark={i === 0 ? pick(MSG.start, lang) : undefined}
                />
              </div>
              <button
                type="button"
                aria-pressed={cmp === e.id}
                aria-label={`${pick(MSG.compare, lang)} ${e.label}`}
                onClick={() => setCmp(cmp === e.id ? null : e.id)}
                style={{
                  ...btnStyle,
                  width: 36,
                  minHeight: 36,
                  padding: 0,
                  justifyContent: 'center',
                  borderColor: cmp === e.id ? T.acc : T.line,
                }}
              >
                <GitCompare size={16} aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
      {picked && <DiffView before={picked.state} after={h.state} lang={lang} />}
    </section>
  );
}

/** Variant 2: side by side before/after for the previous step, with a stepper over the whole history. */
export function SplitHistoryPanel<S>({ h, lang: forced }: HistoryPanelProps<S>) {
  const lang = useLang(forced);
  const before = h.history.past[h.history.past.length - 1];
  return (
    <section
      aria-label={pick(MSG.history, lang)}
      style={{ ...panelStyle, width: 'min(640px, 100%)', padding: 12 }}
    >
      <Header lang={lang}>
        <UndoToolbar h={h} lang={lang} />
      </Header>
      <p style={{ ...font, margin: '0 0 8px', color: T.mute }}>
        {h.history.present.label || pick(MSG.start, lang)}
      </p>
      {before ? (
        <DiffView before={before.state} after={h.state} lang={lang} split />
      ) : (
        <p style={{ ...font, color: T.mute }}>{pick(MSG.noChange, lang)}</p>
      )}
    </section>
  );
}

/** Variant 3: scrubber. Drag the slider through time; the state under it is shown against the current one. */
export function ScrubHistoryPanel<S>({ h, lang: forced }: HistoryPanelProps<S>) {
  const lang = useLang(forced);
  const idx = h.history.past.length;
  const max = h.entries.length - 1;
  const [peek, setPeek] = useState<number | null>(null);
  const shown = h.entries[peek ?? idx];
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <section
      aria-label={pick(MSG.history, lang)}
      style={{ ...panelStyle, width: 'min(520px, 100%)', padding: 12 }}
    >
      <Header lang={lang}>
        <UndoToolbar h={h} lang={lang} />
      </Header>
      <input
        type="range"
        min={0}
        max={Math.max(max, 0)}
        value={peek ?? idx}
        aria-label={pick(MSG.history, lang)}
        aria-valuetext={shown?.label}
        onChange={(e) => setPeek(Number(e.target.value))}
        onPointerUp={() => {
          const t = h.entries[peek ?? idx];
          if (t) h.jump(t.id);
          setPeek(null);
        }}
        onKeyUp={() => {
          const t = h.entries[peek ?? idx];
          if (t) h.jump(t.id);
          setPeek(null);
        }}
        style={{ width: '100%', minHeight: 32, accentColor: T.acc }}
      />
      <p style={{ ...font, margin: '4px 0 8px', display: 'flex', justifyContent: 'space-between' }}>
        <span>{shown?.label || pick(MSG.start, lang)}</span>
        <span style={{ color: T.mute }}>
          {(peek ?? idx) + 1} / {max + 1}
        </span>
      </p>
      {shown && <DiffView before={shown.state} after={h.state} lang={lang} />}
    </section>
  );
}

const lineColor = {
  same: 'transparent',
  add: 'color-mix(in srgb, var(--ap-ok) 22%, transparent)',
  del: 'color-mix(in srgb, var(--ap-danger) 22%, transparent)',
};

/** Line diff of two whole states: unified, or split into Before and After columns. */
export function DiffView({
  before,
  after,
  lang,
  split,
}: {
  before: unknown;
  after: unknown;
  lang: Lang;
  split?: boolean;
}) {
  const ops = useMemo(() => diffLines(stringify(before), stringify(after)), [before, after]);
  const same = ops.every((o) => o.kind === 'same');
  const mono: CSSProperties = {
    fontFamily: 'ui-monospace, Menlo, monospace',
    fontSize: 12,
    whiteSpace: 'pre-wrap',
    margin: 0,
  };
  if (same) return <p style={{ ...font, color: T.mute }}>{pick(MSG.noChange, lang)}</p>;
  if (split) {
    const col = (kind: 'del' | 'add', title: string) => (
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          style={{
            ...font,
            fontSize: 11,
            textTransform: 'uppercase',
            color: T.mute,
            margin: '0 0 4px',
          }}
        >
          {title}
        </h3>
        <pre
          style={{
            ...mono,
            border: `1px solid ${T.line}`,
            borderRadius: T.radiusSm,
            padding: 6,
            overflow: 'auto',
            maxHeight: 240,
          }}
        >
          {ops
            .filter((o) => o.kind === 'same' || o.kind === kind)
            .map((o, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: diff lines are positional
              <div key={i} style={{ background: lineColor[o.kind] }}>
                {o.text || ' '}
              </div>
            ))}
        </pre>
      </div>
    );
    return (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {col('del', pick(MSG.before, lang))}
        {col('add', pick(MSG.after, lang))}
      </div>
    );
  }
  return (
    <pre
      style={{
        ...mono,
        border: `1px solid ${T.line}`,
        borderRadius: T.radiusSm,
        padding: 6,
        overflow: 'auto',
        maxHeight: 200,
        marginTop: 8,
      }}
    >
      {ops.map((o, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: diff lines are positional
        <div key={i} style={{ background: lineColor[o.kind] }}>
          {o.kind === 'add' ? '+ ' : o.kind === 'del' ? '- ' : '  '}
          {o.text}
        </div>
      ))}
    </pre>
  );
}
