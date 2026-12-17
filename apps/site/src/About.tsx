import { Button, cn } from '@apds/ui';
import { Link } from '@tanstack/react-router';
import { Award, FileText, Info, Palette } from 'lucide-react';
import type { ReactNode } from 'react';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);

const SECTIONS = [
  {
    to: '/about/credits',
    label: 'Credits',
    text: 'The people, tools and assets behind APDS.',
    Icon: Award,
  },
  {
    to: '/about/brand',
    label: 'Brand',
    text: 'The mark, the colours and how to use them.',
    Icon: Palette,
  },
  {
    to: '/about/licenses',
    label: 'Licences',
    text: 'The licence status and third-party notices.',
    Icon: FileText,
  },
] as const;

export function AboutIndex() {
  return (
    <>
      <H1>About</H1>
      <Lead>Assembly Point Design System: who made it, how it looks, and what it is built on.</Lead>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
        {SECTIONS.map(({ to, label, text, Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col gap-2 rounded-apds border border-line bg-panel p-[18px] text-fg no-underline hover:border-acc"
          >
            <Icon className="size-5 text-acc" aria-hidden />
            <span className="font-semibold">{label}</span>
            <span className="text-sm text-mute">{text}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

const CREDITS: { role: string; items: string[] }[] = [
  { role: 'Design and direction', items: ['Alexandre D. Roberge'] },
  {
    role: 'Built with',
    items: [
      'React, Vite and Tailwind CSS',
      'TanStack Router and TanStack Query',
      'Hono on Cloudflare Workers, with Zod and Scalar',
      'Lexend, self-hosted through @fontsource-variable/lexend',
      'Lucide icons',
    ],
  },
];

export function Credits() {
  return (
    <>
      <H1>Credits</H1>
      <Lead>The people, tools and assets that make APDS.</Lead>
      {CREDITS.map((group) => (
        <section key={group.role} className="mb-7">
          <h2 className="mb-2 text-xl font-semibold">{group.role}</h2>
          <ul className="m-0 pl-5">
            {group.items.map((item) => (
              <li key={item} className="mb-1.5">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

const SWATCHES = [
  { name: 'Accent', cls: 'bg-acc' },
  { name: 'Success', cls: 'bg-ok' },
  { name: 'Warning', cls: 'bg-warn' },
  { name: 'Danger', cls: 'bg-bad' },
  { name: 'Panel', cls: 'bg-panel border border-line' },
] as const;

export function Brand() {
  return (
    <>
      <H1>Brand</H1>
      <Lead>
        The mark is a circle: the point. Colours come from the theme tokens, so they follow light,
        dark and the skin you pick.
      </Lead>
      <section className="mb-7 flex items-center gap-4 rounded-apds border border-line bg-panel p-5">
        <span className="block size-16 rounded-full bg-acc" aria-hidden />
        <div>
          <p className="m-0 text-lg font-semibold">Assembly Point</p>
          <p className="m-0 text-sm text-mute">Design System (APDS)</p>
        </div>
      </section>
      <h2 className="mb-2 text-xl font-semibold">Colours</h2>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {SWATCHES.map((s) => (
          <li key={s.name} className="flex items-center gap-2 text-sm">
            <span className={cn('block size-8 rounded-apds-sm', s.cls)} aria-hidden />
            {s.name}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Licenses() {
  return (
    <>
      <H1>Licences</H1>
      <Lead>The licence of this project and the notices of the packages it ships.</Lead>
      <div className="flex items-start gap-3 rounded-apds border border-line bg-panel p-4">
        <Info className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
        <p className="m-0">
          APDS does not have a published licence yet. Until one is chosen, all rights are reserved
          by its author.
        </p>
      </div>
      <h2 className="mb-2 mt-9 text-xl font-semibold">Third-party notices</h2>
      <p className="m-0 text-mute">
        Each dependency keeps its own licence. The full list is in the lockfile and in each package
        folder.
      </p>
      <div className="mt-6">
        <Button variant="ghost" onClick={() => window.history.back()}>
          Back
        </Button>
      </div>
    </>
  );
}
