/**
 * Comparisons.tsx: the "how Blue Design compares" page, a feature table against other design systems.
 *
 * Where it lives: apps/site/src, the /comparisons route of the wiki, linked from the docs.
 * Problem: a team choosing a design system wants an honest, quick answer: what is built in, what
 * is partial, what is missing. Marketing copy cannot give that, a table can.
 * What it does: lists the systems (Blue Design, shadcn/ui, MUI, and others) with what each one is, then a
 * table of features with a yes, part or no per system. It also shows live side-by-side demos from
 * LiveDemos, Mui, Antd and MoreComponents, so the comparison can be seen, not only read.
 * Gotcha: the ratings come from each project's public docs. When one of them changes, update the
 * row here, and say so in the changelog.
 */
import { cn } from '@blue-design/ui';
import { Check, Minus, X } from 'lucide-react';
import { useProjectT } from './catalog.project';
import { useWikiT, type WikiKey } from './catalog.wiki';
import { Antd } from './demos/Antd';
import { MoreComponents } from './demos/MoreComponents';
import { Mui } from './demos/Mui';
import { OthersMore } from './demos/OthersMore';
import { ShadcnData } from './demos/ShadcnData';
import { ShadcnOverlays } from './demos/ShadcnOverlays';
import { useSiteT } from './i18n';
import { LibrariesProvider, LibraryGate, LibraryPicker } from './LibraryPicker';
import { LiveDemos } from './LiveDemos';

const SHADCN = ['shadcn/ui'];

type Level = 'yes' | 'part' | 'no';
type Row = { feature: WikiKey; cells: [Level, Level, Level, Level, Level]; note?: string };

const SYSTEMS: { name: string; what: WikiKey }[] = [
  { name: 'Blue Design', what: 'Site.Comparisons.Systems.BlueDesign.Description' },
  { name: 'shadcn/ui', what: 'Site.Comparisons.Systems.Shadcn.Description' },
  { name: 'MUI', what: 'Site.Comparisons.Systems.Mui.Description' },
  { name: 'Chakra UI', what: 'Site.Comparisons.Systems.Chakra.Description' },
  { name: 'Ant Design', what: 'Site.Comparisons.Systems.Antd.Description' },
];

// yes = built in; part = partial, or a separate package; no = not offered. Compiled from each project's public docs.
const ROWS: Row[] = [
  {
    feature: 'Site.Comparisons.Features.LightDark.Label',
    cells: ['yes', 'yes', 'yes', 'yes', 'yes'],
  },
  {
    feature: 'Site.Comparisons.Features.Skins.Label',
    cells: ['yes', 'part', 'yes', 'yes', 'yes'],
  },
  {
    feature: 'Site.Comparisons.Features.Locales.Label',
    cells: ['yes', 'no', 'part', 'no', 'yes'],
  },
  {
    feature: 'Site.Comparisons.Features.ContextMenus.Label',
    cells: ['yes', 'yes', 'part', 'part', 'yes'],
  },
  {
    feature: 'Site.Comparisons.Features.Resizable.Label',
    cells: ['yes', 'yes', 'no', 'no', 'yes'],
  },
  {
    feature: 'Site.Comparisons.Features.Charts.Label',
    cells: ['yes', 'yes', 'part', 'part', 'part'],
  },
  { feature: 'Site.Comparisons.Features.ThreeD.Label', cells: ['yes', 'no', 'no', 'no', 'no'] },
  {
    feature: 'Site.Comparisons.Features.Economy.Label',
    cells: ['yes', 'no', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.Offline.Label',
    cells: ['yes', 'no', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.Scrollbars.Label',
    cells: ['yes', 'no', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.LinkPreview.Label',
    cells: ['yes', 'no', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.Builder.Label',
    cells: ['yes', 'no', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.Source.Label',
    cells: ['no', 'yes', 'no', 'no', 'no'],
  },
  {
    feature: 'Site.Comparisons.Features.Ecosystem.Label',
    cells: ['no', 'yes', 'yes', 'yes', 'yes'],
  },
];

const LEVEL_KEY: Record<Level, WikiKey> = {
  yes: 'Site.Comparisons.Level.Yes.Label',
  part: 'Site.Comparisons.Level.Part.Label',
  no: 'Site.Comparisons.Level.No.Label',
};

function Mark({ level }: { level: Level }) {
  const t = useWikiT();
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
      <span className="sr-only">{t(LEVEL_KEY[level])}</span>
    </span>
  );
}

const PICK: { name: string; when: WikiKey }[] = [
  { name: 'Blue Design', when: 'Site.Comparisons.Pick.BlueDesign.Description' },
  { name: 'shadcn/ui', when: 'Site.Comparisons.Pick.Shadcn.Description' },
  { name: 'MUI', when: 'Site.Comparisons.Pick.Mui.Description' },
  { name: 'Chakra UI', when: 'Site.Comparisons.Pick.Chakra.Description' },
  { name: 'Ant Design', when: 'Site.Comparisons.Pick.Antd.Description' },
];

const BEHIND: WikiKey[] = [
  'Site.Comparisons.Behind.Scope.Description',
  'Site.Comparisons.Behind.Age.Description',
  'Site.Comparisons.Behind.Source.Description',
  'Site.Comparisons.Behind.Accessibility.Description',
];

export function Comparisons() {
  return (
    <LibrariesProvider>
      <ComparisonsBody />
    </LibrariesProvider>
  );
}

function ComparisonsBody() {
  const t = useWikiT();
  const farm = useProjectT();
  const site = useSiteT();
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {site('Site.Page.Comparisons.Title')}
      </h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{farm('Site.Farm.Comparisons.Lead')}</p>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SYSTEMS.map((s) => (
          <div key={s.name} className="rounded-lg border border-line bg-panel p-4">
            <div className="font-semibold">{s.name}</div>
            <p className="m-0 mt-1 text-sm text-mute">{t(s.what)}</p>
          </div>
        ))}
      </div>

      <div
        role="region"
        aria-label={t('Site.Comparisons.Table.Title')}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard reachable (axe scrollable-region-focusable)
        tabIndex={0}
        className="overflow-x-auto rounded-lg border border-line bg-bg"
      >
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">{t('Site.Comparisons.Table.Title')}</caption>
          <thead>
            <tr className="border-b border-line bg-panel">
              <th scope="col" className="p-3 font-semibold">
                {t('Site.Comparisons.Table.Feature.Label')}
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
                  {t(r.feature)}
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
      <p className="m-0 mt-2 text-sm text-mute">{t('Site.Comparisons.Table.Note.Description')}</p>

      <LibraryPicker />
      <LibraryGate names={SHADCN}>
        <LiveDemos />
        <MoreComponents />
        <ShadcnOverlays />
        <ShadcnData />
      </LibraryGate>
      <LibraryGate names={['MUI']}>
        <Mui />
      </LibraryGate>
      <LibraryGate names={['Ant Design', 'Chakra UI']}>
        <Antd />
      </LibraryGate>
      <LibraryGate names={['MUI', 'Ant Design', 'Chakra UI']}>
        <OthersMore />
      </LibraryGate>

      <h2 className="mb-2 mt-9 text-xl font-semibold">{t('Site.Comparisons.Pick.Title')}</h2>
      <ul className="m-0 list-none p-0">
        {PICK.map((p) => (
          <li key={p.name} className="mb-2">
            <strong>{p.name}:</strong> {t(p.when)}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 mt-9 text-xl font-semibold">{t('Site.Comparisons.Behind.Title')}</h2>
      <ul className="m-0 pl-5">
        {BEHIND.map((b) => (
          <li key={b} className="mb-1.5">
            {t(b)}
          </li>
        ))}
      </ul>
    </>
  );
}
