import { type ReactNode, useSyncExternalStore } from 'react';
import { clampTimescale, getTimescale, setTimescale, subscribeTimescale } from './timescale';

/** The global scale as a React value. */
export function useTimescale(): [number, (v: number) => void] {
  const v = useSyncExternalStore(subscribeTimescale, getTimescale, () => 1);
  return [v, setTimescale];
}

/** Runs everything inside at `value` times the global speed (0.5 = half speed). */
export function TimeScale({
  value,
  children,
  className,
}: {
  value: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-timescale={clampTimescale(value)} className={className}>
      {children}
    </div>
  );
}

/** Slider for the global scale; shown as a multiplier, with a reset. */
export function TimescaleControl({ label = 'Speed' }: { label?: string }) {
  const [scale, set] = useTimescale();
  return (
    <label className="inline-flex items-center gap-2 text-[length:var(--ap-text-sm)] text-[var(--ap-text)]">
      <span>{label}</span>
      <input
        type="range"
        min={0.1}
        max={2}
        step={0.05}
        value={Math.min(2, Math.max(0.1, scale))}
        onChange={(e) => set(Number(e.target.value))}
        onDoubleClick={() => set(1)}
        aria-label={label}
        aria-valuetext={`x${scale}`}
      />
      <output className="min-w-[3ch] tabular-nums">×{Number(scale.toFixed(2))}</output>
    </label>
  );
}
