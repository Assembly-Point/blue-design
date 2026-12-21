/**
 * QuadEditor.tsx: four draggable corners over a picture, for marking an area seen in perspective.
 *
 * Where it lives: packages/ui, next to Webcam and Lightbox. Ported from the Chess table app, where
 * the corners of a board are marked in a camera image. Any calibration uses the same thing: a
 * document in a photo, a screen to project onto, a field on a map.
 * What it gives you: the picture (your children, an img, video or canvas), an outline of the four
 * corners, an optional grid drawn in true perspective, and a message when the corners make a shape
 * that cannot be used (three in a line, sides that cross). It is controlled: you pass the corners
 * (value) and get new ones (onChange), in picture pixels, listed clockwise from the top left.
 * Accessibility: each corner is a button with a name. Arrow keys move it one pixel, Shift ten, so
 * the area can be set without a pointer. Handles are 44 px to touch. Nothing animates.
 * Worth knowing: the shape is not blocked while it is invalid, because the person has to pass
 * through invalid positions to get from one valid one to another. Check validateQuad before using it.
 */
import { type KeyboardEvent, type PointerEvent, type ReactNode, useId, useRef } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';
import {
  type CornerIndex,
  gridSegments,
  moveCorner,
  nudgeCorner,
  type Quad,
  validateQuad,
} from './quad-model';

export interface QuadEditorProps {
  /** Width of the picture in the units of `value` (usually pixels). */
  width: number;
  /** Height of the picture. */
  height: number;
  /** The four corners, clockwise from the top left. */
  value: Quad;
  onChange: (value: Quad) => void;
  /** Divisions of the perspective grid: 8 for a chessboard, 0 (default) for the outline only. */
  grid?: number;
  /** Names of the corners in the same order, for screen readers. Defaults to the four positions. */
  cornerLabels?: readonly [string, string, string, string];
  /** Accessible name of the whole area. */
  label?: string;
  /** Distance of one arrow key press, in picture units. Shift multiplies it by ten. Default 1. */
  step?: number;
  disabled?: boolean;
  /** The picture: an img, a video or a canvas sized to fill its box. */
  children?: ReactNode;
  className?: string;
}

const CORNER_KEYS = [
  'Ui.QuadEditor.Corner.TopLeft.Label',
  'Ui.QuadEditor.Corner.TopRight.Label',
  'Ui.QuadEditor.Corner.BottomRight.Label',
  'Ui.QuadEditor.Corner.BottomLeft.Label',
] as const;

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function QuadEditor({
  width,
  height,
  value,
  onChange,
  grid = 0,
  cornerLabels,
  label,
  step = 1,
  disabled = false,
  children,
  className,
}: QuadEditorProps) {
  const t = useUiT();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const problem = validateQuad(value);
  const tone = problem ? 'var(--ap-danger)' : 'var(--ap-accent-solid)';

  const toPicture = (event: PointerEvent): { x: number; y: number } | null => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * width,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>, index: CornerIndex) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const point = toPicture(event);
    if (point) onChange(moveCorner(value, index, point, width, height));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: CornerIndex) => {
    const arrow = ARROWS[event.key];
    if (disabled || !arrow || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const distance = step * (event.shiftKey ? 10 : 1);
    onChange(nudgeCorner(value, index, arrow[0] * distance, arrow[1] * distance, width, height));
  };

  const polygon = value.map((p) => `${p.x},${p.y}`).join(' ');
  const hintId = `${id}-hint`;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        ref={box}
        role="group"
        aria-label={label ?? t('Ui.QuadEditor.Label')}
        aria-describedby={hintId}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={cn(
          'relative w-full touch-none select-none overflow-hidden rounded-blue-design-sm border-[length:var(--ap-border-width)] border-line bg-bg',
          disabled && 'opacity-(--ap-disabled-opacity)',
        )}
      >
        <div className="absolute inset-0 [&>*]:h-full [&>*]:w-full">{children}</div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {grid > 0 &&
            !problem &&
            gridSegments(value, grid).map(([a, b]) => (
              <line
                key={`${a.x}-${a.y}-${b.x}-${b.y}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={tone}
                strokeOpacity={0.55}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          {/* A dashed outline when invalid, so the state is not carried by colour alone. */}
          <polygon
            points={polygon}
            fill="none"
            stroke={tone}
            strokeWidth={2}
            strokeDasharray={problem ? '6 4' : undefined}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {value.map((p, i) => {
          const index = i as CornerIndex;
          const name = cornerLabels?.[index] ?? t(CORNER_KEYS[index]);
          const position = t('Ui.QuadEditor.Position.Label', {
            x: Math.round(p.x),
            y: Math.round(p.y),
          });
          const positionId = `${id}-pos-${i}`;
          return (
            <button
              // The order of the corners never changes, so the index is a stable key.
              // biome-ignore lint/suspicious/noArrayIndexKey: four fixed corners
              key={i}
              type="button"
              disabled={disabled}
              aria-label={name}
              aria-describedby={positionId}
              onPointerDown={onPointerDown}
              onPointerMove={(event) => onPointerMove(event, index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%` }}
              className="group absolute flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-0 bg-transparent p-0 active:cursor-grabbing disabled:cursor-not-allowed"
            >
              <span
                aria-hidden="true"
                style={{ borderColor: tone }}
                className="size-4 rounded-full border-2 bg-bg group-hover:bg-ap-hover group-active:bg-ap-press"
              />
              <span id={positionId} className="sr-only">
                {position}
              </span>
            </button>
          );
        })}
      </div>
      <span id={hintId} className="sr-only">
        {t('Ui.QuadEditor.Keys.Hint')}
      </span>
      {problem && (
        <p role="status" className="m-0 text-sm text-bad">
          {t(
            problem === 'collinear'
              ? 'Ui.QuadEditor.Problem.Collinear.Error'
              : 'Ui.QuadEditor.Problem.NotConvex.Error',
          )}
        </p>
      )}
    </div>
  );
}
