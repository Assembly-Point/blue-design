import type { ReactNode } from 'react';

/** One demo row: the real APDS component on the left, a lookalike of another system on the right.
 *  `themeClass` is the lookalike's root CSS class: it must set its own background and colour. */
export function Pair({
  title,
  apds,
  other,
  name,
  themeClass,
}: {
  title: string;
  apds: ReactNode;
  other: ReactNode;
  name: string;
  themeClass: string;
}) {
  return (
    <section className="mb-6">
      <h3 className="m-0 mb-2 text-base font-semibold">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-bg p-4">
          <div className="mb-3 text-xs font-medium uppercase tracking-wide text-mute">APDS</div>
          {apds}
        </div>
        <div className={`${themeClass} rounded-lg border border-line p-4`}>
          <div className="mb-3 text-xs font-medium uppercase tracking-wide opacity-70">{name}</div>
          {other}
        </div>
      </div>
    </section>
  );
}
