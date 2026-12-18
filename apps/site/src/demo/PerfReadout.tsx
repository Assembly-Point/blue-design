import { useEffect, useState } from 'react';
import { useSiteT } from '../i18n';

/**
 * Demo-only readout: node and wire counts, and the average frame interval from requestAnimationFrame
 * over the last 30 frames. It re-renders only itself, so it adds no cost to the editor while panning.
 * Gotcha: an idle page reports about 16.7 ms; the cost shows when the canvas is panned or zoomed.
 */
export function PerfReadout({ nodes, wires }: { nodes: number; wires: number }) {
  const t = useSiteT();
  const [ms, setMs] = useState(0);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let sum = 0;
    let frames = 0;
    const tick = (now: number) => {
      sum += now - last;
      frames++;
      last = now;
      if (frames === 30) {
        setMs(sum / frames);
        sum = 0;
        frames = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <output data-testid="perf-readout" className="block text-xs text-mute">
      {t('Site.Demo.Graph.Perf', { nodes, wires, ms: ms.toFixed(1) })}
    </output>
  );
}
