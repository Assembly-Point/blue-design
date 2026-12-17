/**
 * Headings.tsx: the page title, lead paragraph and section heading shared by the wiki pages.
 *
 * Where it lives: apps/site/src. One place for the type scale, so a new page starts like the others.
 */
import type { ReactNode } from 'react';

export const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
export const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);
export const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-9 mb-2.5 text-xl font-semibold">{children}</h2>
);
