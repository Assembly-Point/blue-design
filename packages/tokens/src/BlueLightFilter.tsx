import { useFilterOpacity } from './react';

/** Mount once near the root. Yellow multiply layer, never above 0.6 opacity, ignores pointer events. */
export function BlueLightFilter() {
  const opacity = useFilterOpacity();
  return <div className="ap-blue-filter" aria-hidden="true" style={{ opacity }} />;
}
