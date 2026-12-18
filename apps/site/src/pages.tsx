/**
 * pages.tsx: the two "layer" pages of the wiki (Elements, Components) in one file.
 *
 * Where it lives: apps/site/src, the routes for those layers in router.tsx.
 * Problem: Blue Design is taught in layers, from basic shapes up to components, and the site is itself a tool
 * (Bleuet, for growing blueberries) built with them. Each page must teach its layer with live examples.
 * What it does: Elements shows the basic shapes as a berry, a crate, a frost warning, a name and a gesture, then
 * the element catalogue. Components shows every component of the system, described on the left and running in
 * Bleuet on the right (gallery/ComponentDocs.tsx), then the package map and the popup rules.
 * STATUS_COLOR gives the colour of each roadmap status; system progress lives on the Roadmap page.
 * Gotcha: the status colours are shared with the Roadmap, so change STATUS_COLOR in one place only.
 */
import { SkeletonGallery, SpinnerGallery } from '@blue-design/ui';
import { Droplets, Eye, Snowflake, Sprout, Wheat } from 'lucide-react';
import type { ReactNode } from 'react';
import { ComponentGallery } from './ComponentGallery';
import { usePagesT } from './catalog.pages';
import { useWikiT, type WikiKey } from './catalog.wiki';
import { Ds } from './farm/xray';
import { ComponentDocs } from './gallery/ComponentDocs';
import { useHashScroll } from './gallery/useHashScroll';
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

function Card({
  name,
  title,
  text,
  children,
}: {
  name: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <Ds name={name}>
      <div className="h-full rounded-blue-design border border-line bg-panel p-[18px]">
        <div className="flex h-16 items-center gap-3">{children}</div>
        <h3 className="mt-3 mb-1 text-base font-semibold">{title}</h3>
        <p className="m-0 text-sm text-mute">{text}</p>
      </div>
    </Ds>
  );
}

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">{children}</div>
);

/** A berry ripens from green through amber to the accent: three circles, one caption each. */
function Berries() {
  const t = usePagesT();
  const stages = [
    ['bg-ok', 'Site.Elements.Ripeness.Green'],
    ['bg-warn', 'Site.Elements.Ripeness.Pink'],
    ['bg-acc', 'Site.Elements.Ripeness.Blue'],
  ] as const;
  return (
    <>
      {stages.map(([tone, key]) => (
        <div key={key} className="flex flex-col items-center gap-1">
          <div className={`size-9 rounded-full ${tone}`} role="img" aria-label={t(key)} />
          <span className="text-xs text-mute">{t(key)}</span>
        </div>
      ))}
    </>
  );
}

const CRATE_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** A crate: nine berries inside a square. */
function Crate() {
  return (
    <div
      className="grid size-16 grid-cols-3 content-center justify-items-center gap-1 rounded-lg border-2 border-line bg-bg p-1.5"
      aria-hidden="true"
    >
      {CRATE_SLOTS.map((n) => (
        <div key={n} className="size-3.5 rounded-full bg-acc" />
      ))}
    </div>
  );
}

function Warning() {
  return (
    <div
      className="grid size-16 place-items-center bg-warn pt-3 text-bg"
      style={{ clipPath: 'polygon(50% 6%,96% 92%,4% 92%)' }}
      aria-hidden="true"
    >
      <Snowflake className="size-6" />
    </div>
  );
}

export function Elements() {
  const t = useWikiT();
  const pages = usePagesT();
  const site = useSiteT();
  useHashScroll();
  return (
    <>
      <H1>{site('Site.Page.Elements.Title')}</H1>
      <Lead>{pages('Site.Elements.Lead')}</Lead>
      <H2>{pages('Site.Elements.Shapes.Title')}</H2>
      <Grid>
        <Card
          name="Circle"
          title={pages('Site.Elements.Circle.Title')}
          text={pages('Site.Elements.Circle.Description')}
        >
          <Berries />
        </Card>
        <Card
          name="Square"
          title={pages('Site.Elements.Square.Title')}
          text={pages('Site.Elements.Square.Description')}
        >
          <Crate />
        </Card>
        <Card
          name="Triangle"
          title={pages('Site.Elements.Triangle.Title')}
          text={pages('Site.Elements.Triangle.Description')}
        >
          <Warning />
        </Card>
        <Card
          name="Text"
          title={pages('Site.Elements.Text.Title')}
          text={pages('Site.Elements.Text.Description')}
        >
          <span className="text-3xl font-bold">{pages('Site.Elements.Text.Sample')}</span>
        </Card>
        <Card
          name="Icon"
          title={pages('Site.Elements.Icon.Title')}
          text={pages('Site.Elements.Icon.Description')}
        >
          <Droplets className="size-7 text-acc" aria-hidden />
          <Sprout className="size-7 text-ok" aria-hidden />
          <Wheat className="size-7 text-warn" aria-hidden />
          <Eye className="size-7 text-mute" aria-hidden />
        </Card>
      </Grid>
      <H2>{t('Site.Layers.Elements.Spinners.Title')}</H2>
      <Ds name="Spinner">
        <SpinnerGallery />
      </Ds>
      <H2>{t('Site.Layers.Elements.Skeletons.Title')}</H2>
      <Ds name="Skeleton">
        <SkeletonGallery />
      </Ds>
      <SpecCatalog layer="element" />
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
  const pages = usePagesT();
  const site = useSiteT();
  return (
    <>
      <H1>{site('Site.Page.Components.Title')}</H1>
      <Lead>{pages('Site.Components.Lead')}</Lead>
      <ComponentDocs />
      <SpecCatalog layer="component" />
      <ComponentGallery />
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
        <a className="text-acc" href="/design/app/operations">
          {t('Site.Layers.Components.Demo.Action')}
        </a>
      </p>
    </>
  );
}
