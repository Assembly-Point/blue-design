/**
 * ProgressRing.tsx: a round checkbox that fills as a circle with the task's progress, like a Notes checklist.
 *
 * Context: ShareList draws one per row; the builder uses it as a real button that ticks a task. An empty ring is
 * not started, an arc is partly done, a filled disc with a check is done.
 * What it implements: an SVG ring (track plus arc from twelve o'clock, clockwise). With onToggle it is a
 * button with aria-pressed; without it is an image with a percent label.
 * Gotcha: the colour comes from --share-acc (ShareList sets the Notes yellow), falling back to the accent.
 */
import { Check } from 'lucide-react';

export interface ProgressRingProps {
  /** 0..1. */
  progress: number;
  /** Accessible name, e.g. the task title plus its percent. */
  label: string;
  size?: number;
  onToggle?: () => void;
}

/** The drawing alone: track, arc, or a filled disc with a check. */
function Glyph({ progress, size }: { progress: number; size: number }) {
  const p = Math.min(1, Math.max(0, progress));
  const done = p >= 1;
  const stroke = Math.max(2, size / 12);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ring = (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="block">
      {done ? (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2}
          fill="var(--share-acc, var(--ap-accent))"
        />
      ) : (
        <>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--share-track, var(--ap-border))"
            strokeWidth={stroke}
          />
          {p > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="var(--share-acc, var(--ap-accent))"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${c * p} ${c}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )}
        </>
      )}
    </svg>
  );
  return (
    <span className="relative inline-grid shrink-0 place-items-center">
      {ring}
      {done && (
        <Check
          aria-hidden
          strokeWidth={3}
          className="absolute text-white"
          style={{ width: size * 0.58, height: size * 0.58 }}
        />
      )}
    </span>
  );
}

export function ProgressRing({ progress, label, size = 24, onToggle }: ProgressRingProps) {
  const done = progress >= 1;
  if (!onToggle) {
    return (
      <span role="img" aria-label={label} className="inline-flex shrink-0">
        <Glyph progress={progress} size={size} />
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={done}
      onClick={onToggle}
      className="inline-flex shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none hover:bg-ap-hover active:bg-ap-press focus-visible:ring-2 focus-visible:ring-ap-focus"
    >
      <Glyph progress={progress} size={size} />
    </button>
  );
}
