/**
 * Comparisons.tsx: the "how APDS compares" page, a feature table against other design systems.
 *
 * Where it lives: apps/site/src, the /comparisons route of the wiki, linked from the docs.
 * Problem: a team choosing a design system wants an honest, quick answer: what is built in, what
 * is partial, what is missing. Marketing copy cannot give that, a table can.
 * What it does: lists the systems (APDS, shadcn/ui, MUI, and others) with what each one is, then a
 * table of features with a yes, part or no per system. It also shows live side-by-side demos from
 * LiveDemos, Mui, Antd and MoreComponents, so the comparison can be seen, not only read.
 * Gotcha: the ratings come from each project's public docs. When one of them changes, update the
 * row here, and say so in the changelog.
 */
import { cn } from '@apds/ui';
import { Check, Minus, X } from 'lucide-react';
import { Antd } from './demos/Antd';
import { MoreComponents } from './demos/MoreComponents';
import { Mui } from './demos/Mui';
import { OthersMore } from './demos/OthersMore';
import { ShadcnData } from './demos/ShadcnData';
import { ShadcnOverlays } from './demos/ShadcnOverlays';
import { LiveDemos } from './LiveDemos';

type Level = 'yes' | 'part' | 'no';
type Row = { feature: string; cells: [Level, Level, Level, Level, Level]; note?: string };

const SYSTEMS = [
  { name: 'APDS', what: 'Our own: tokens, components, systems, wiki and builder in one place.' },
  { name: 'shadcn/ui', what: 'Copy-paste components on Radix and Tailwind that you own and edit.' },
  { name: 'MUI', what: 'Material Design components from npm, with a deep theme system.' },
  { name: 'Chakra UI', what: 'Accessible React components styled with props and a theme.' },
  { name: 'Ant Design', what: 'Large enterprise set with built-in locales and dense data views.' },
] as const;

// yes = built in; part = partial, or a separate package; no = not offered. Compiled from each project's public docs.
const ROWS: Row[] = [
  { feature: 'Light and dark', cells: ['yes', 'yes', 'yes', 'yes', 'yes'] },
  { feature: 'Several skins, switched live', cells: ['yes', 'part', 'yes', 'yes', 'yes'] },
  { feature: 'French and English built in', cells: ['yes', 'no', 'part', 'no', 'yes'] },
  { feature: 'Right-click menus', cells: ['yes', 'yes', 'part', 'part', 'yes'] },
  {
    feature: 'Resizable sections that remember their size',
    cells: ['yes', 'yes', 'no', 'no', 'yes'],
  },
  { feature: 'Charts', cells: ['yes', 'yes', 'part', 'part', 'part'] },
  { feature: '3D scenes', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'Economy mode on weak devices', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'Offline-first data layer', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'Themed scrollbars', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'Link-preview helper', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'Wiki and drag-and-drop builder', cells: ['yes', 'no', 'no', 'no', 'no'] },
  { feature: 'You own the component source', cells: ['no', 'yes', 'no', 'no', 'no'] },
  { feature: 'Mature ecosystem and docs', cells: ['no', 'yes', 'yes', 'yes', 'yes'] },
];

const LABEL: Record<Level, string> = { yes: 'Yes', part: 'Partly', no: 'No' };

function Mark({ level }: { level: Level }) {
  const Icon = level === 'yes' ? Check : level === 'part' ? Minus : X;
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center',
        level === 'yes' ? 'text-acc' : 'text-mute',
        level === 'no' && 'opacity-60',
      )}
    >
      <Icon size={18} aria-hidden="true" />
      <span className="sr-only">{LABEL[level]}</span>
    </span>
  );
}

const PICK: { name: string; when: string }[] = [
  {
    name: 'APDS',
    when: 'You build several Assembly Point apps that must look and behave alike, in French and English, on phones and weak devices.',
  },
  {
    name: 'shadcn/ui',
    when: 'You want the source in your repo, one app, and full freedom to rewrite any component.',
  },
  {
    name: 'MUI',
    when: 'Material Design is the look you want, or you need its data grid and date pickers.',
  },
  { name: 'Chakra UI', when: 'You like styling with props and want accessible defaults quickly.' },
  {
    name: 'Ant Design',
    when: 'You ship dense admin tools and want forms, tables and locales ready.',
  },
];

const BEHIND = [
  'Fewer components than MUI or Ant Design, and no data grid at their level.',
  'Younger: fewer users, fewer third-party examples, less battle testing.',
  'Components live in shared packages, so you cannot edit one in place the way shadcn/ui allows.',
  'Accessibility is checked by us, not by a large community.',
];

export function Comparisons() {
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">Comparisons</h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">
        APDS next to shadcn/ui, MUI, Chakra UI and Ant Design.
      </p>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SYSTEMS.map((s) => (
          <div key={s.name} className="rounded-lg border border-line bg-panel p-4">
            <div className="font-semibold">{s.name}</div>
            <p className="m-0 mt-1 text-sm text-mute">{s.what}</p>
          </div>
        ))}
      </div>

      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard reachable (axe scrollable-region-focusable) */}
      <div
        role="region"
        tabIndex={0}
        className="overflow-x-auto rounded-lg border border-line bg-bg"
      >
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            Feature comparison of APDS and four common design systems
          </caption>
          <thead>
            <tr className="border-b border-line bg-panel">
              <th scope="col" className="p-3 font-semibold">
                Feature
              </th>
              {SYSTEMS.map((s) => (
                <th key={s.name} scope="col" className="p-3 text-center font-semibold">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.feature} className="border-b border-line last:border-b-0">
                <th scope="row" className="p-3 font-normal">
                  {r.feature}
                </th>
                {r.cells.map((c, i) => (
                  <td key={SYSTEMS[i]?.name ?? i} className="p-3 text-center">
                    <Mark level={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-2 text-sm text-mute">
        Partly means a separate package or something you build yourself. Compiled from each
        project's public docs on 2026-12-17: check them before quoting.
      </p>

      <LiveDemos />
      <MoreComponents />
      <ShadcnOverlays />
      <ShadcnData />
      <Mui />
      <Antd />
      <OthersMore />

      <h2 className="mb-2 mt-9 text-xl font-semibold">When to pick which</h2>
      <ul className="m-0 list-none p-0">
        {PICK.map((p) => (
          <li key={p.name} className="mb-2">
            <strong>{p.name}:</strong> {p.when}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 mt-9 text-xl font-semibold">Where APDS is behind</h2>
      <ul className="m-0 pl-5">
        {BEHIND.map((b) => (
          <li key={b} className="mb-1.5">
            {b}
          </li>
        ))}
      </ul>
    </>
  );
}
