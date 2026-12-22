/**
 * SidePanelHandle.tsx: the divider on the right edge of a SidePanel.
 *
 * Drag it, or use the arrow, Home and End keys. Shrinking the panel well past its minimum width
 * turns it into the icon rail; dragging the rail back out opens it again. Double-click resets.
 */
import { useRef } from 'react';
import { keyResize, PANEL_LIMITS, type PanelState, resizeTo } from './sidePanelState';

export function SidePanelHandle({
  label,
  state,
  rail,
  patch,
  onDrag,
}: {
  label: string;
  state: PanelState;
  rail: boolean;
  patch: (p: Partial<PanelState>) => void;
  /** Told when a drag starts and ends, so the panel can drop its width transition. */
  onDrag: (dragging: boolean) => void;
}) {
  /** Width when the drag began: what the panel reopens at after being dragged down to icons. */
  const start = useRef<number | null>(null);
  const end = () => {
    start.current = null;
    onDrag(false);
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={PANEL_LIMITS.rail}
      aria-valuemax={PANEL_LIMITS.max}
      aria-valuenow={rail ? PANEL_LIMITS.rail : state.width}
      tabIndex={0}
      className="group absolute inset-y-0 -right-1.5 z-10 hidden w-3 cursor-col-resize touch-none select-none justify-center outline-none md:flex"
      onPointerDown={(e) => {
        start.current = state.width;
        onDrag(true);
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const left = e.currentTarget.parentElement?.getBoundingClientRect().left ?? 0;
        patch(resizeTo(e.clientX - left, start.current));
      }}
      onPointerUp={end}
      onLostPointerCapture={end}
      onDoubleClick={() => patch({ width: PANEL_LIMITS.default, collapsed: false })}
      onKeyDown={(e) => {
        const next = keyResize(e.key, e.shiftKey, state);
        if (!next) return;
        patch(next);
        e.preventDefault();
      }}
    >
      <span className="h-full w-0.5 bg-transparent transition-colors group-hover:bg-acc group-focus-visible:bg-acc group-active:bg-acc" />
    </div>
  );
}
