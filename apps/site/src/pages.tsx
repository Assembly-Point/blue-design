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
import { useWikiT, type WikiKey } from './catalog.wiki';
import { type RoadmapItem, useRoadmap } from './data';
import { useSiteT } from './i18n';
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
  return <div className={`${base} grid place-items-center text-3xl font-bold`}>Aa</div>; // i18n-ignore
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
  const t = useWikiT();
  return (
    <>
      <H1>{t('Site.Layers.Philosophy.Hero.Title')}</H1>
      <Lead>{t('Site.Layers.Philosophy.Hero.Description')}</Lead>
      <figure
        className="my-6 flex max-w-[48rem] items-center gap-3 rounded-apds border border-dashed border-line px-4 py-3 text-mute"
        aria-label={t('Site.Layers.Philosophy.Quote.Label')}
      >
        <Quote className="size-5 shrink-0" aria-hidden />
        <figcaption className="text-sm italic">
          {t('Site.Layers.Philosophy.Quote.Empty')}
        </figcaption>
      </figure>
      <H2>{t('Site.Layers.Philosophy.Principles.Title')}</H2>
      <Grid>
        <Card
          kind="circle"
          title={t('Site.Layers.Philosophy.Principles.Friendly.Title')}
          text={t('Site.Layers.Philosophy.Principles.Friendly.Description')}
        />
        <Card
          kind="square"
          title={t('Site.Layers.Philosophy.Principles.Popups.Title')}
          text={t('Site.Layers.Philosophy.Principles.Popups.Description')}
        />
        <Card
          kind="tri"
          title={t('Site.Layers.Philosophy.Principles.Icons.Title')}
          text={t('Site.Layers.Philosophy.Principles.Icons.Description')}
        />
        <Card
          kind="circle"
          title={t('Site.Layers.Philosophy.Principles.Shape.Title')}
          text={t('Site.Layers.Philosophy.Principles.Shape.Description')}
        />
        <Card
          kind="square"
          title={t('Site.Layers.Philosophy.Principles.Resize.Title')}
          text={t('Site.Layers.Philosophy.Principles.Resize.Description')}
        />
        <Card
          kind="text"
          title={t('Site.Layers.Philosophy.Principles.Font.Title')}
          text={t('Site.Layers.Philosophy.Principles.Font.Description')}
        />
        <Card
          kind="tri"
          title={t('Site.Layers.Philosophy.Principles.Performance.Title')}
          text={t('Site.Layers.Philosophy.Principles.Performance.Description')}
        />
      </Grid>
    </>
  );
}

export function Elements() {
  const t = useWikiT();
  const site = useSiteT();
  return (
    <>
      <H1>{site('Site.Page.Elements.Title')}</H1>
      <Lead>{t('Site.Layers.Elements.Hero.Description')}</Lead>
      <Grid>
        <Card
          kind="circle"
          title={t('Site.Layers.Elements.Shapes.Circle.Title')}
          text={t('Site.Layers.Elements.Shapes.Circle.Description')}
        />
        <Card
          kind="square"
          title={t('Site.Layers.Elements.Shapes.Square.Title')}
          text={t('Site.Layers.Elements.Shapes.Square.Description')}
        />
        <Card
          kind="tri"
          title={t('Site.Layers.Elements.Shapes.Triangle.Title')}
          text={t('Site.Layers.Elements.Shapes.Triangle.Description')}
        />
        <Card
          kind="text"
          title={t('Site.Layers.Elements.Shapes.Text.Title')}
          text={t('Site.Layers.Elements.Shapes.Text.Description')}
        />
        <Card
          kind="circle"
          title={t('Site.Layers.Elements.Shapes.Icon.Title')}
          text={t('Site.Layers.Elements.Shapes.Icon.Description')}
        />
      </Grid>
      <H2>{t('Site.Layers.Elements.Spinners.Title')}</H2>
      <SpinnerGallery />
      <SpecCatalog layer="element" />
    </>
  );
}

function RoadmapRows({ groups }: { groups: string[] }) {
  const t = useWikiT();
  const { data, isPending, isError } = useRoadmap();
  if (isPending) return <p className="text-mute">{t('Site.Layers.Roadmap.Loading')}</p>;
  if (isError) return <p className="text-bad">{t('Site.Layers.Roadmap.Error')}</p>;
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

const POPUP_RULES = [
  'Site.Layers.Components.Popups.Primary.Description',
  'Site.Layers.Components.Popups.Close.Description',
  'Site.Layers.Components.Popups.Spacing.Description',
  'Site.Layers.Components.Popups.Header.Description',
  'Site.Layers.Components.Popups.Dismiss.Description',
  'Site.Layers.Components.Popups.Prefer.Description',
  'Site.Layers.Components.Popups.Destructive.Description',
  'Site.Layers.Components.Popups.Backdrop.Description',
  'Site.Layers.Components.Popups.Phone.Description',
] satisfies WikiKey[];

export function Components() {
  const t = useWikiT();
  const site = useSiteT();
  return (
    <>
      <H1>{site('Site.Page.Components.Title')}</H1>
      <Lead>{t('Site.Layers.Components.Hero.Description')}</Lead>
      <div className="flex flex-wrap items-center gap-3 rounded-apds border border-line bg-panel p-5">
        <Button variant="primary" icon={<Plus className="size-4" />}>
          {t('Site.Layers.Components.Buttons.Primary.Action')}
        </Button>
        <Button icon={<Download className="size-4" />}>
          {t('Site.Layers.Components.Buttons.Secondary.Action')}
        </Button>
        <Button variant="ghost" icon={<Search className="size-4" />}>
          {t('Site.Layers.Components.Buttons.Ghost.Action')}
        </Button>
        <Button variant="danger" icon={<Trash2 className="size-4" />}>
          {t('Site.Layers.Components.Buttons.Danger.Action')}
        </Button>
        <Dropdown
          label={t('Site.Layers.Components.Dropdown.Label')}
          icon={<Circle className="size-4" />}
          items={[
            {
              id: 'a',
              label: t('Site.Layers.Components.Dropdown.First.Label'),
              icon: <Circle className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'b',
              label: t('Site.Layers.Components.Dropdown.Second.Label'),
              icon: <Circle className="size-4" />,
              onSelect: () => {},
            },
          ]}
        />
        <Input
          label={t('Site.Layers.Components.Input.Label')}
          icon={<Search className="size-4" />}
          placeholder={t('Site.Layers.Components.Input.Placeholder')}
        />
      </div>
      <ComponentGallery />
      <SpecCatalog layer="component" />
      <h2 className="mb-2 mt-9 text-xl font-semibold">
        {t('Site.Layers.Components.Popups.Title')}
      </h2>
      <ul className="m-0 pl-5">
        {POPUP_RULES.map((k) => (
          <li key={k} className="mb-1.5">
            {t(k)}
          </li>
        ))}
      </ul>
      <p>
        <a className="text-acc" href="/design/demo/">
          {t('Site.Layers.Components.Demo.Action')}
        </a>
      </p>
      <RoadmapRows groups={['Components']} />
    </>
  );
}

export function Systems() {
  const t = useWikiT();
  const site = useSiteT();
  return (
    <>
      <H1>{site('Site.Page.Systems.Title')}</H1>
      <Lead>{t('Site.Layers.Systems.Hero.Description')}</Lead>
      <RoadmapRows groups={['Systems', 'App shell']} />
    </>
  );
}
