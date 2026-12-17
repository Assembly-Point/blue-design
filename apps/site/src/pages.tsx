/**
 * pages.tsx: the four main "layer" pages of the wiki (Philosophy, Elements, Components, Systems) in one file.
 *
 * Where it lives: apps/site/src, the routes for those four layers in router.tsx.
 * Problem: APDS is taught in four layers, from principles down to whole systems. Each page must
 * teach its layer with live examples, not only text, and keep the same look.
 * What it does: Philosophy states the principles, Elements shows the basic shapes and icons,
 * Components shows the variants, and Systems shows how the pieces combine. Each page reads the
 * roadmap for its status badges (STATUS_COLOR gives the colour of each status).
 * Gotcha: the status colours are shared with the Roadmap, so change STATUS_COLOR in one place only.
 */
import { Button, Dropdown, Input, SpinnerGallery } from '@apds/ui';
import { Circle, Download, Plus, Quote, Search, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ComponentGallery } from './ComponentGallery';
import { type RoadmapItem, useRoadmap } from './data';
import { SpecCatalog } from './SpecCatalog';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);
const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-9 mb-2.5 text-xl font-semibold">{children}</h2>
);

type ShapeKind = 'circle' | 'square' | 'tri' | 'text';

function Shape({ kind }: { kind: ShapeKind }) {
  const base = 'size-14';
  if (kind === 'circle') return <div className={`${base} rounded-full bg-acc`} />;
  if (kind === 'square') return <div className={`${base} rounded-lg bg-ok`} />;
  if (kind === 'tri')
    return (
      <div className={`${base} bg-warn`} style={{ clipPath: 'polygon(50% 6%,96% 92%,4% 92%)' }} />
    );
  return <div className={`${base} grid place-items-center text-3xl font-bold`}>Aa</div>;
}

function Card({ kind, title, text }: { kind: ShapeKind; title: string; text: string }) {
  return (
    <div className="rounded-apds border border-line bg-panel p-[18px]">
      <Shape kind={kind} />
      <h3 className="mt-3 mb-1 text-base font-semibold">{title}</h3>
      <p className="m-0 text-sm text-mute">{text}</p>
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">{children}</div>
);

export function Philosophy() {
  return (
    <>
      <H1>Computers should be our friends</H1>
      <Lead>
        One design system for every app we make: simple first, detail on demand, never in your way.
      </Lead>
      <figure
        className="my-6 flex max-w-[48rem] items-center gap-3 rounded-apds border border-dashed border-line px-4 py-3 text-mute"
        aria-label="Quote slot, empty for now"
      >
        <Quote className="size-5 shrink-0" aria-hidden />
        <figcaption className="text-sm italic">Quote coming</figcaption>
      </figure>
      <H2>Principles</H2>
      <Grid>
        <Card kind="circle" title="Friendly" text="Warm, forgiving, never cold or hostile." />
        <Card
          kind="square"
          title="Popups over page changes"
          text="Stay where you are; open things on top."
        />
        <Card kind="tri" title="Icons everywhere" text="Every button and dropdown carries one." />
        <Card
          kind="circle"
          title="Yours to shape"
          text="Themes, scale, language, shortcuts, units."
        />
        <Card
          kind="square"
          title="Resizable everywhere"
          text="Every section on a page can be resized: drag the divider, or use the arrow keys."
        />
        <Card
          kind="text"
          title="Lexend by default"
          text="Lexend is the default font: friendly, easy to read, made for reading speed."
        />
        <Card
          kind="tri"
          title="Adaptive performance"
          text="The app notices a struggling device and switches to economy mode (battery and leaf icon): fewer animations, lighter 3D. You can always override it."
        />
      </Grid>
    </>
  );
}

export function Elements() {
  return (
    <>
      <H1>Elements</H1>
      <Lead>The point is the only thing there ever is. Everything else is shaped from it.</Lead>
      <Grid>
        <Card
          kind="circle"
          title="Circle: the point"
          text="The first shape. A person, an item, a status, a beginning."
        />
        <Card
          kind="square"
          title="Square: content"
          text="Holds things: cards, panels, windows, cells."
        />
        <Card
          kind="tri"
          title="Triangle: direction"
          text="Arrows, warnings, play, expand and collapse."
        />
        <Card
          kind="text"
          title="Text"
          text="Labels and meaning, always legible, always translatable."
        />
        <Card kind="circle" title="Icon" text="A tiny picture that speaks first. From vvd-icons." />
      </Grid>
      <H2>Spinners</H2>
      <SpinnerGallery />
      <SpecCatalog layer="element" />
    </>
  );
}

function RoadmapRows({ groups }: { groups: string[] }) {
  const { data, isPending, isError } = useRoadmap();
  if (isPending) return <p className="text-mute">Loading</p>;
  if (isError) return <p className="text-bad">Could not load the roadmap.</p>;
  return (
    <>
      {groups.map((g) => (
        <section key={g}>
          <H2>{g}</H2>
          {data.items
            .filter((i: RoadmapItem) => i.g === g)
            .map((i) => (
              <div key={i.t} className="flex items-center gap-2.5 border-b border-line py-3">
                <span
                  className={`rounded-full border border-line px-2.5 text-xs ${STATUS_COLOR[i.s]}`}
                >
                  {i.s}
                </span>
                {i.t}
              </div>
            ))}
        </section>
      ))}
    </>
  );
}

export const STATUS_COLOR = {
  done: 'text-ok',
  doing: 'text-acc',
  next: 'text-warn',
  later: 'text-mute',
} as const;

export function Components() {
  return (
    <>
      <H1>Components</H1>
      <Lead>
        Buttons, dropdowns, inputs, menus: elements combined into one job. Live from @apds/ui.
      </Lead>
      <div className="flex flex-wrap items-center gap-3 rounded-apds border border-line bg-panel p-5">
        <Button variant="primary" icon={<Plus className="size-4" />}>
          Primary
        </Button>
        <Button icon={<Download className="size-4" />}>Secondary</Button>
        <Button variant="ghost" icon={<Search className="size-4" />}>
          Ghost
        </Button>
        <Button variant="danger" icon={<Trash2 className="size-4" />}>
          Danger
        </Button>
        <Dropdown
          label="Dropdown"
          icon={<Circle className="size-4" />}
          items={[
            { id: 'a', label: 'First', icon: <Circle className="size-4" />, onSelect: () => {} },
            { id: 'b', label: 'Second', icon: <Circle className="size-4" />, onSelect: () => {} },
          ]}
        />
        <Input label="Input" icon={<Search className="size-4" />} placeholder="Type here" />
      </div>
      <ComponentGallery />
      <SpecCatalog layer="component" />
      <h2 className="mb-2 mt-9 text-xl font-semibold">Good practices: popups</h2>
      <ul className="m-0 pl-5">
        {[
          'The primary action sits on the right, last. Cancel and secondary actions go to its left.',
          'The close button is the same distance from the right edge as the title is from the left edge.',
          'At least 24 px of space between the content and the action buttons.',
          'Title on the left, close button on the right, one row.',
          'Escape, the backdrop and the close button all dismiss it. Focus is trapped inside and returns to what opened it.',
          'Prefer a popup to a page change: the person keeps their place.',
          'A destructive action names exactly what will be removed.',
          'Background blur and darkness are the person’s choice, with sliders and a reset.',
          'On phones it becomes a bottom sheet with full-width, thumb-reachable actions.',
        ].map((t) => (
          <li key={t} className="mb-1.5">
            {t}
          </li>
        ))}
      </ul>
      <p>
        <a className="text-acc" href="/design/demo/">
          Every component and the sync engine run in the demo.
        </a>
      </p>
      <RoadmapRows groups={['Components']} />
    </>
  );
}

export function Systems() {
  return (
    <>
      <H1>Systems</H1>
      <Lead>
        Groups of components, or groups of systems: settings, search, saves, history, the full app
        shell.
      </Lead>
      <RoadmapRows groups={['Systems', 'App shell']} />
    </>
  );
}
