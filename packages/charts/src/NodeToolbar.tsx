// biome-ignore-all lint/a11y: toolbar and status roles are explicit, as in NodeEditor
import { Maximize2, Redo2, Undo2, ZoomIn, ZoomOut } from 'lucide-react';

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
  status: string;
}) {
  return (
    <div className="flex items-center gap-1" role="toolbar" aria-label="Graph tools">
      {!readOnly && (
        <>
          <button
            type="button"
            className={btn}
            aria-label="Undo"
            disabled={!canUndo}
            onClick={onUndo}
          >
            <Undo2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={btn}
            aria-label="Redo"
            disabled={!canRedo}
            onClick={onRedo}
          >
            <Redo2 size={15} aria-hidden="true" />
          </button>
        </>
      )}
      <button type="button" className={btn} aria-label="Zoom in" onClick={() => onZoom(1.25)}>
        <ZoomIn size={15} aria-hidden="true" />
      </button>
      <button type="button" className={btn} aria-label="Zoom out" onClick={() => onZoom(0.8)}>
        <ZoomOut size={15} aria-hidden="true" />
      </button>
      <button type="button" className={btn} aria-label="Fit to view" onClick={onFit}>
        <Maximize2 size={15} aria-hidden="true" />
      </button>
      <span role="status" className="ml-2 text-xs text-[var(--ap-text-muted)]">
        {status}
      </span>
    </div>
  );
}
