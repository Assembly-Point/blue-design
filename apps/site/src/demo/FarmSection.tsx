import type { ReactNode } from 'react';

/** A titled block of the farm pages. The id is the anchor, so a link opens straight on it. */
export function FarmSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-4 flex-col gap-2">
      <h2 className="text-lg font-medium text-fg">{title}</h2>
      {children}
    </section>
  );
}
