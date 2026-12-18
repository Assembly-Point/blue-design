/**
 * Pair.tsx: one row of the comparison pages, the Blue Design component beside a lookalike of another system.
 *
 * Where it lives: apps/site/src/demos. Every comparison demo (Antd, Chakra, Mui, MoreComponents)
 * builds its rows with this component, so all rows look alike.
 * Problem: a side-by-side is only useful if both halves are framed the same way, with the same title
 * and the same spacing, so the eye compares the controls, not the frames.
 * What it does: lays out the title, the real Blue Design component on the left and the other system on the
 * right, with the other system's name as a label. The themeClass prop applies that system's look to its own half.
 * Gotcha: the lookalike must set its own background and text colour through themeClass. Otherwise it
 * inherits the Blue Design colours and the comparison is no longer fair.
 */
import type { ReactNode } from 'react';
import { useLibraryOn } from '../LibraryPicker';

/** One demo row: the real Blue Design component on the left, a lookalike of another system on the right.
 *  `themeClass` is the lookalike's root CSS class: it must set its own background and colour. */
export function Pair({
  title,
  blueDesign,
  other,
  name,
  themeClass,
}: {
  title: string;
  blueDesign: ReactNode;
  other: ReactNode;
  name: string;
  themeClass: string;
}) {
  const on = useLibraryOn(name);
  if (!on) return null;
  return (
    <section className="mb-6">
      <h3 className="m-0 mb-2 text-base font-semibold">{title}</h3>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-bg p-4">
          <div className="mb-3 text-xs font-medium uppercase tracking-wide text-mute">
            Blue Design
          </div>
          {blueDesign}
        </div>
        <div className={`${themeClass} rounded-lg border border-line p-4`}>
          <div className="mb-3 text-xs font-medium uppercase tracking-wide opacity-70">{name}</div>
          {other}
        </div>
      </div>
    </section>
  );
}
