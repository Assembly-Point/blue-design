import { Redo2, Undo2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { type Lang, msg, useLang } from './i18n';
import { btnStyle } from './tokens';
import type { UseHistory } from './useHistory';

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
      aria-label={msg('Commands.History.Label', lang)}
      style={{ display: 'inline-flex', gap: 6 }}
    >
      <button
        type="button"
        style={iconBtn(h.canUndo)}
        disabled={!h.canUndo}
        onClick={h.undo}
        aria-label={`${msg('Commands.Undo.Label', lang)} (Ctrl+Z)`}
        title={`${msg('Commands.Undo.Tooltip', lang)} (Ctrl+Z)`}
      >
        <Undo2 size={18} aria-hidden />
      </button>
      <button
        type="button"
        style={iconBtn(h.canRedo)}
        disabled={!h.canRedo}
        onClick={h.redo}
        aria-label={`${msg('Commands.Redo.Label', lang)} (Ctrl+Shift+Z)`}
        title={`${msg('Commands.Redo.Tooltip', lang)} (Ctrl+Shift+Z)`}
      >
        <Redo2 size={18} aria-hidden />
      </button>
    </div>
  );
}
