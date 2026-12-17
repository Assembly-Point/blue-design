// biome-ignore-all lint/a11y: toolbar and status roles are explicit, as in NodeEditor
import { Maximize2, Redo2, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { useT } from './catalog';

const btn =
  'apc-focus inline-flex h-7 w-7 items-center justify-center rounded text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

export function NodeToolbar({
  readOnly,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onZoom,
  onFit,
  status,
}: {
  readOnly?: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoom: (factor: number) => void;
  onFit: () => void;
  /** Already translated status line. */
  status: string;
}) {
  const t = useT();
  return (
    <div
      className="flex items-center gap-1"
      role="toolbar"
      aria-label={t('Charts.NodeEditor.Toolbar.Label')}
    >
      {!readOnly && (
        <>
          <button
            type="button"
            className={btn}
            aria-label={t('Charts.NodeEditor.Toolbar.Undo.Label')}
            disabled={!canUndo}
            onClick={onUndo}
          >
            <Undo2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={btn}
            aria-label={t('Charts.NodeEditor.Toolbar.Redo.Label')}
            disabled={!canRedo}
            onClick={onRedo}
          >
            <Redo2 size={15} aria-hidden="true" />
          </button>
        </>
      )}
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.ZoomIn.Label')}
        onClick={() => onZoom(1.25)}
      >
        <ZoomIn size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.ZoomOut.Label')}
        onClick={() => onZoom(0.8)}
      >
        <ZoomOut size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={t('Charts.NodeEditor.Toolbar.Fit.Label')}
        onClick={onFit}
      >
        <Maximize2 size={15} aria-hidden="true" />
      </button>
      <span role="status" className="ml-2 text-xs text-[var(--ap-text-muted)]">
        {status}
      </span>
    </div>
  );
}
