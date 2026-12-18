/**
 * LazyMount.tsx: mounts its children only when they come near the screen.
 *
 * Where it lives: apps/site/src/gallery, wraps every live demo of the Components page.
 * Problem: the page runs about sixty live components, some with canvases or 3D; mounting all at once would
 * freeze a phone and burn the battery.
 * What it does: shows a quiet placeholder of fixed height, then mounts the demo once it is within 400 px of the
 * viewport, and keeps it mounted so state is not lost on scroll.
 * Gotcha: the placeholder has the demo's minimum height, so anchors land in the same place before and after.
 */
import { Skeleton } from '@blue-design/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';

interface LazyMountProps {
  children: ReactNode;
  /** Accessible name of the placeholder. */
  label: string;
  /** Height of the placeholder in rem. */
  minRem?: number;
}

export function LazyMount({ children, label, minRem = 8 }: LazyMountProps) {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = box.current;
    if (seen || !el) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          watcher.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [seen]);
  return (
    <div ref={box}>
      {seen ? (
        children
      ) : (
        <Skeleton.Group label={label}>
          <Skeleton height={`${minRem}rem`} />
        </Skeleton.Group>
      )}
    </div>
  );
}
