/**
 * dashboardUi.tsx: the small layout pieces shared by the dashboard widgets.
 *
 * Where it lives: apps/site/src/farm. Card is the frame of a widget that is not a chart (charts bring their own
 * ChartShell frame); FILL makes the single child of a <Ds> frame fill the frame, so tiles in one grid row
 * keep the same height.
 * Gotcha: the surface and border use the same tokens as ChartShell, so charts and cards look like one family.
 */
import type { ReactNode } from 'react';

/** Apply to <Ds className=...>: the one component inside stretches to the frame (the lens chip is an <a>). */
export const FILL = 'flex [&>:not(a)]:min-w-0 [&>:not(a)]:flex-1';

export function Card({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={`flex flex-col gap-3 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3 ${className}`}
    >
      <h2 className="m-0 text-sm font-medium text-[var(--ap-text)]">{title}</h2>
      {children}
    </section>
  );
}
