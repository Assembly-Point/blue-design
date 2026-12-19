/**
 * PalettePreview.tsx: a small live picture of a palette entry, shown while the pointer or focus is on it.
 *
 * Where it lives: apps/builder/src, drawn by Palette.tsx next to the entry that is hovered or focused.
 * Problem: names alone ("Context menu, floating") do not show what a component looks like.
 * What it does: after a short pause it renders that one component with its defaults, scaled down and
 * inert, in the skin and mode of the current page. Only one preview exists at a time, so the cost is
 * one render per hover, and nothing is drawn for touch screens.
 * Gotcha: 3D scenes and stress tests are skipped (a WebGL context per hover is too heavy); those
 * entries just show no picture. The preview is a sibling of the list, in a fixed position, so the
 * scrolling palette never clips it.
 */
import { useEffect, useState } from 'react';
import { Boundary } from './NodeView';
import { type ComponentDef, resolveProps } from './registry';
import { useBuilder } from './store';
import { skinAttrs } from './tokens';

/** Width the component is drawn at before scaling, and the scale. The box is PREVIEW_W * SCALE wide. */
const NATURAL_W = 560;
const SCALE = 0.5;
const PREVIEW_H = 180;
const DELAY_MS = 220;

export const hasPreview = (def: ComponentDef) => def.pkg !== 'three' && !/stress/.test(def.id);

export interface PreviewTarget {
  def: ComponentDef;
  /** The entry's rect on screen, to place the picture beside it. */
  rect: DOMRect;
}

export function PalettePreview({ target }: { target: PreviewTarget | null }) {
  const project = useBuilder((s) => s.project);
  const [shown, setShown] = useState<PreviewTarget | null>(null);

  useEffect(() => {
    setShown(null);
    if (!target || !hasPreview(target.def)) return;
    const timer = setTimeout(() => setShown(target), DELAY_MS);
    return () => clearTimeout(timer);
  }, [target]);

  if (!shown) return null;
  const { def, rect } = shown;
  const w = NATURAL_W * SCALE;
  const left = Math.min(rect.right + 8, window.innerWidth - w - 8);
  const top = Math.max(8, Math.min(rect.top, window.innerHeight - PREVIEW_H - 8));
  return (
    <div
      className="ab-preview"
      style={{ left, top, width: w, height: PREVIEW_H }}
      aria-hidden
      inert
    >
      <div
        className="ap-page ap-skin-scope ab-preview-page"
        {...skinAttrs(project.theme, project.skin)}
        style={{ width: NATURAL_W, transform: `scale(${SCALE})`, minHeight: 0 }}
      >
        <Boundary type={def.id}>{def.render(resolveProps(def, {}), undefined)}</Boundary>
      </div>
    </div>
  );
}
