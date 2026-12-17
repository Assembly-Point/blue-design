/**
 * pages.tsx: the two "layer" pages of the wiki (Elements, Components) in one file.
 *
 * Where it lives: apps/site/src, the routes for those four layers in router.tsx.
 * Problem: APDS is taught in layers, from basic shapes up to components. Each page must
 * teach its layer with live examples, not only text, and keep the same look.
 * What it does: Elements shows the basic shapes and icons, Components shows the live components.
 * STATUS_COLOR gives the colour of each roadmap status; system progress lives on the Roadmap page.
 * Gotcha: the status colours are shared with the Roadmap, so change STATUS_COLOR in one place only.
 */
import { Button, Dropdown, Input, SpinnerGallery } from '@apds/ui';
import { Circle, Download, Plus, Search, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { ComponentGallery } from './ComponentGallery';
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

export function Elements() {
  const t = useSiteT();
  return (
    <>
      <H1>{t('Site.Page.Elements.Title')}</H1>
      <Lead>{t('Site.Elements.Lead')}</Lead>
      <Grid>
        <Card
          kind="circle"
          title={t('Site.Elements.Circle.Title')}
          text={t('Site.Elements.Circle.Text')}
        />
        <Card
          kind="square"
          title={t('Site.Elements.Square.Title')}
          text={t('Site.Elements.Square.Text')}
        />
        <Card
          kind="tri"
          title={t('Site.Elements.Triangle.Title')}
          text={t('Site.Elements.Triangle.Text')}
        />
        <Card
          kind="text"
          title={t('Site.Elements.Text.Title')}
          text={t('Site.Elements.Text.Text')}
        />
        <Card
          kind="circle"
          title={t('Site.Elements.Icon.Title')}
          text={t('Site.Elements.Icon.Text')}
        />
      </Grid>
      <H2>{t('Site.Elements.Spinners.Heading')}</H2>
      <SpinnerGallery />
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

export function Components() {
  const t = useSiteT();
  return (
    <>
      <H1>{t('Site.Page.Components.Title')}</H1>
      <Lead>{t('Site.Components.Lead')}</Lead>
      <div className="flex flex-wrap items-center gap-3 rounded-apds border border-line bg-panel p-5">
        <Button variant="primary" icon={<Plus className="size-4" />}>
          {t('Site.Components.Button.Primary.Label')}
        </Button>
        <Button icon={<Download className="size-4" />}>
          {t('Site.Components.Button.Secondary.Label')}
        </Button>
        <Button variant="ghost" icon={<Search className="size-4" />}>
          {t('Site.Components.Button.Ghost.Label')}
        </Button>
        <Button variant="danger" icon={<Trash2 className="size-4" />}>
          {t('Site.Components.Button.Danger.Label')}
        </Button>
        <Dropdown
          label={t('Site.Components.Dropdown.Label')}
          icon={<Circle className="size-4" />}
          items={[
            {
              id: 'a',
              label: t('Site.Components.Dropdown.First.Label'),
              icon: <Circle className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'b',
              label: t('Site.Components.Dropdown.Second.Label'),
              icon: <Circle className="size-4" />,
              onSelect: () => {},
            },
          ]}
        />
        <Input
          label={t('Site.Components.Input.Label')}
          icon={<Search className="size-4" />}
          placeholder={t('Site.Components.Input.Placeholder')}
        />
      </div>
      <ComponentGallery />
      <SpecCatalog layer="component" />
      <h2 className="mb-2 mt-9 text-xl font-semibold">{t('Site.Components.Practices.Heading')}</h2>
      <ul className="m-0 pl-5">
        {(
          [
            'Site.Components.Practice.Action',
            'Site.Components.Practice.Close',
            'Site.Components.Practice.Gap',
            'Site.Components.Practice.Row',
            'Site.Components.Practice.Dismiss',
            'Site.Components.Practice.Popup',
            'Site.Components.Practice.Destructive',
            'Site.Components.Practice.Backdrop',
            'Site.Components.Practice.Phone',
          ] as const
        ).map((k) => (
          <li key={k} className="mb-1.5">
            {t(k)}
          </li>
        ))}
      </ul>
      <p>
        <a className="text-acc" href="/design/demo/">
          {t('Site.Components.Demo.Link')}
        </a>
      </p>
    </>
  );
}
