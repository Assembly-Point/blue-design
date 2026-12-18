/**
 * ShortcutPanels.tsx: the keyboard cheat sheet and the panel where people change their shortcuts
 *
 * Context: APDS offers keyboard shortcuts for the power user, and a person must be able to find
 * them and change them. This file draws the two screens for that: a read-only cheat sheet and a
 * rebind panel where you pick a command, press the new keys, and see conflicts before saving.
 * What it implements: CheatSheet lists every command with its shortcut, grouped by scope. RebindPanel
 * lists the same commands; clicking a row records the next key press, findConflicts() (in
 * shortcuts.ts) warns when another command already uses it, and a reset button restores the
 * defaults. useCheatSheetKey() wires the "?" key that opens the cheat sheet. Both panels re-render
 * when the shortcut map or the command registry changes, through useSyncExternalStore.
 * Gotcha: the "?" key opens the cheat sheet only when focus is not in a text field (isEditable),
 * so typing a question mark in a form never opens it.
 */
import { Keyboard, RotateCcw, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Kbd } from './ContextMenu';
import { type Lang, msg, useLang } from './i18n';
import { type CommandRegistry, labelOf } from './registry';
import { eventToCombo, isEditable, type ShortcutMap } from './shortcuts';
import { btnStyle, font, overlayStyle, panelStyle, T } from './tokens';

interface Props {
  registry: CommandRegistry;
  map: ShortcutMap;
  lang?: Lang;
  /** Called after Reset all with an Undo; the host shows it (commands cannot import feedback). */
  onUndoable?: (o: { title: string; onUndo: () => void }) => void;
}

function useVersion(map: ShortcutMap, registry: CommandRegistry) {
  useSyncExternalStore(
    (f) => {
      const a = map.subscribe(f);
      const b = registry.subscribe(f);
      return () => {
        a();
        b();
      };
    },
    () => map.version() * 1000 + registry.version(),
    () => 0,
  );
}

const groupByScope = (registry: CommandRegistry) => {
  const g = new Map<string, ReturnType<CommandRegistry['list']>>();
  for (const c of registry.list()) g.set(c.scope, [...(g.get(c.scope) ?? []), c]);
  return [...g.entries()];
};

/** Rebind panel: click a row, press the new combo, resolve conflicts, reset to defaults. */
export function RebindPanel({ registry, map, lang: forced, onUndoable }: Props) {
  const lang = useLang(forced);
  /** Reset all, then offer Undo through the host (toasts). The host decides how to show it. */
  const resetAll = () => {
    const saved = map.snapshot();
    map.reset();
    onUndoable?.({
      title: msg('Commands.Shortcuts.Reset.Action', lang),
      onUndo: () => map.restore(saved),
    });
  };
  useVersion(map, registry);
  const [rec, setRec] = useState<string | null>(null);
  const [clash, setClash] = useState<{ id: string; combo: string; other: string } | null>(null);

  useEffect(() => {
    if (!rec) return;
    const on = (e: KeyboardEvent) => {
      (e as { __apdsRecording?: boolean }).__apdsRecording = true;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') return setRec(null);
      const combo = eventToCombo(e);
      if (!combo) return;
      const r = map.set(rec, combo);
      if (r.conflict && !r.ok) setClash({ id: rec, combo, other: r.conflict });
      setRec(null);
    };
    document.addEventListener('keydown', on, true);
    return () => document.removeEventListener('keydown', on, true);
  }, [rec, map]);

  const name = (id: string) => {
    const c = registry.get(id);
    return c ? labelOf(c, lang) : id;
  };

  return (
    <section
      aria-label={msg('Commands.Shortcuts.Label', lang)}
      style={{ ...panelStyle, width: 'min(560px, 100%)', padding: 12 }}
    >
      <header style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Keyboard size={18} aria-hidden />
        <h2 style={{ ...font, margin: 0, fontSize: 16, flex: 1 }}>
          {msg('Commands.Shortcuts.Title', lang)}
        </h2>
        <button type="button" style={btnStyle} onClick={resetAll}>
          <RotateCcw size={16} aria-hidden />
          {msg('Commands.Shortcuts.Reset.Action', lang)}
        </button>
      </header>
      {clash && (
        <div
          role="alert"
          style={{
            border: `1px solid ${T.bad}`,
            borderRadius: T.radiusSm,
            padding: 8,
            marginBottom: 8,
            display: 'flex',
            gap: 8,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ flex: 1, minWidth: 160 }}>
            <Kbd combo={clash.combo} /> {msg('Commands.Shortcuts.Conflict.Label', lang)}{' '}
            <strong>{name(clash.other)}</strong>
          </span>
          <button
            type="button"
            style={btnStyle}
            onClick={() => {
              map.set(clash.id, clash.combo, { swap: true });
              setClash(null);
            }}
          >
            {msg('Commands.Shortcuts.Swap.Action', lang)}
          </button>
          <button type="button" style={btnStyle} onClick={() => setClash(null)}>
            <X size={16} aria-hidden />
            {msg('Commands.Shortcuts.Cancel.Action', lang)}
          </button>
        </div>
      )}
      {groupByScope(registry).map(([scope, cmds]) => (
        <div key={scope}>
          <h3
            style={{
              ...font,
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              color: T.mute,
              margin: '10px 4px 4px',
            }}
          >
            {scope}
          </h3>
          {cmds.map((c) => {
            const b = map.get(c.id);
            const recording = rec === c.id;
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  minHeight: 40,
                  padding: '0 4px',
                }}
              >
                <c.icon size={16} aria-hidden style={{ flex: 'none' }} />
                <span style={{ flex: 1, ...font }}>{labelOf(c, lang)}</span>
                <button
                  type="button"
                  aria-label={`${labelOf(c, lang)}: ${b ?? '-'}`}
                  onClick={() => setRec(recording ? null : c.id)}
                  style={{
                    ...btnStyle,
                    minWidth: 96,
                    justifyContent: 'center',
                    borderColor: recording ? T.acc : T.line,
                  }}
                >
                  {recording ? (
                    msg('Commands.Shortcuts.Record.Placeholder', lang)
                  ) : b ? (
                    <Kbd combo={b} />
                  ) : (
                    '-'
                  )}
                </button>
                <button
                  type="button"
                  aria-label={msg('Commands.Shortcuts.Reset.Label', lang)}
                  disabled={!map.isCustom(c.id)}
                  onClick={() => map.reset(c.id)}
                  style={{
                    ...btnStyle,
                    width: 36,
                    padding: 0,
                    justifyContent: 'center',
                    opacity: map.isCustom(c.id) ? 1 : 0.4,
                  }}
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

export interface CheatSheetProps extends Props {
  open: boolean;
  onClose: () => void;
}

/** "?" cheat-sheet: every bound shortcut grouped by scope. */
export function CheatSheet({ registry, map, open, onClose, lang: forced }: CheatSheetProps) {
  const lang = useLang(forced);
  useVersion(map, registry);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    return () => opener.current?.focus?.({ preventScroll: true });
  }, [open]);
  if (!open) return null;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: backdrop click closes; Escape handled on the dialog
    <div
      role="presentation"
      style={{ ...overlayStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={msg('Commands.Shortcuts.Label', lang)}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        style={{
          ...panelStyle,
          width: 'min(720px, 94vw)',
          maxHeight: '86vh',
          overflow: 'auto',
          padding: 16,
        }}
      >
        <header style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Keyboard size={18} aria-hidden />
          <h2 style={{ ...font, margin: 0, fontSize: 16, flex: 1 }}>
            {msg('Commands.Shortcuts.Title', lang)}
          </h2>
          <button
            type="button"
            // biome-ignore lint/a11y/noAutofocus: lands focus inside the dialog
            autoFocus
            aria-label={msg('Commands.Shortcuts.Close.Label', lang)}
            onClick={onClose}
            style={{ ...btnStyle, width: 36, padding: 0, justifyContent: 'center' }}
          >
            <X size={16} aria-hidden />
          </button>
        </header>
        <div style={{ columnWidth: 280, columnGap: 24 }}>
          {groupByScope(registry).map(([scope, cmds]) => {
            const bound = cmds.filter((c) => map.get(c.id));
            if (!bound.length) return null;
            return (
              <div key={scope} style={{ breakInside: 'avoid', marginBottom: 12 }}>
                <h3
                  style={{
                    ...font,
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '.06em',
                    color: T.mute,
                    margin: '0 0 4px',
                  }}
                >
                  {scope}
                </h3>
                {bound.map((c) => (
                  <div
                    key={c.id}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 32 }}
                  >
                    <c.icon size={14} aria-hidden style={{ color: T.mute }} />
                    <span style={{ flex: 1, ...font }}>{labelOf(c, lang)}</span>
                    <Kbd combo={map.get(c.id) as string} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Opens the cheat-sheet on "?" outside text fields. */
export function useCheatSheetKey(): [boolean, (v: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !isEditable(e.target)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', on, true);
    return () => document.removeEventListener('keydown', on, true);
  }, []);
  return [open, setOpen];
}
