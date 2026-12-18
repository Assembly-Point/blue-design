/**
 * ComponentGallery.tsx: live controls and the map of every component package, for /components.
 *
 * Where it lives: apps/site, shown under the Components page.
 * Problem: the page only showed buttons, a dropdown and an input, while the system now ships tables,
 * charts, menus, toasts, 3D and more that visitors could not find.
 * What it does: draws the small @blue-design/ui controls live (switch, slider, popup), then one card per
 * component package with what it holds and a link to where it runs in the demo.
 * Gotcha: this list is by hand; add a card when a package gains a component, and point `demo` at a
 * route that exists in apps/site/src/demo/routes.tsx.
 */
import { Button, Dialog, Slider, Switch } from '@blue-design/ui';
import { AppWindow, Check, ExternalLink, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { usePagesT } from './catalog.pages';
import { useSiteT } from './i18n';

type PagesKey = Parameters<ReturnType<typeof usePagesT>>[0];

const PACKAGES: { pkg: string; what?: string; whatKey?: PagesKey; demo: string }[] = [
  {
    pkg: '@blue-design/ui',
    whatKey: 'Site.Gallery.Ui.What',
    demo: '/design/demo/',
  },
  {
    pkg: '@blue-design/data',
    what: 'Table with sort and search, tree, inspector, calendar, Gantt, mind map, kanban, documents, sheet',
    demo: '/design/demo/data',
  },
  {
    pkg: '@blue-design/charts',
    what: 'Bar, line and area charts, donut, heatmap, stat tiles, 2D map, force graph, node editor, perf panel',
    demo: '/design/demo/',
  },
  {
    pkg: '@blue-design/commands',
    what: 'Ctrl+K palette with fuzzy search and AI mode, right-click menus, undo and redo, shortcuts',
    demo: '/design/demo/',
  },
  {
    pkg: '@blue-design/feedback',
    what: 'Toasts with undo, bell and inbox, async states, error reports, push permission',
    demo: '/design/demo/',
  },
  {
    pkg: '@blue-design/three',
    what: '3D scene, map extrusion, spinners, quality tiers that follow economy mode',
    demo: '/design/demo/3d',
  },
  {
    pkg: '@blue-design/shell',
    what: 'Header and navigation, settings window, splash, new version banner, CI pill, debug console',
    demo: '/design/demo/settings',
  },
  {
    pkg: '@blue-design/systems',
    what: 'Profile, saves (local, cloud, Drive), onboarding, automations, assistant, map',
    demo: '/design/demo/sync',
  },
] as const;

export function ComponentGallery() {
  const t = usePagesT();
  const site = useSiteT();
  const [on, setOn] = useState(true);
  const [volume, setVolume] = useState(60);
  const [open, setOpen] = useState(false);
  return (
    <>
      <h2 className="mt-9 mb-2.5 text-xl font-semibold">{t('Site.Gallery.Controls.Title')}</h2>
      <div className="flex flex-wrap items-center gap-6 rounded-blue-design border border-line bg-panel p-5">
        <div className="flex items-center gap-2.5 text-sm">
          <Switch checked={on} onChange={setOn} label={t('Site.Gallery.Switch.Label')} />
          {t('Site.Gallery.Switch.Label')}
        </div>
        <Slider
          label={t('Site.Gallery.Slider.Label')}
          icon={<SlidersHorizontal className="size-4" />}
          value={volume}
          onChange={setVolume}
          format={(v) => `${v} %`}
        />
        <Button icon={<AppWindow className="size-4" />} onClick={() => setOpen(true)}>
          {t('Site.Gallery.Popup.Open.Action')}
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('Site.Gallery.Popup.Title')}
        footer={
          <>
            <Button icon={<X size={14} aria-hidden />} onClick={() => setOpen(false)}>
              {t('Site.Gallery.Popup.Cancel.Action')}
            </Button>
            <Button
              variant="primary"
              icon={<Check size={14} aria-hidden />}
              onClick={() => setOpen(false)}
            >
              {site('Site.Panel.Done.Action')}
            </Button>
          </>
        }
      >
        {t('Site.Gallery.Popup.Description')}
      </Dialog>
      <h2 className="mt-9 mb-2.5 text-xl font-semibold">{t('Site.Gallery.Packages.Title')}</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
        {PACKAGES.map((p) => (
          <article key={p.pkg} className="rounded-blue-design border border-line bg-panel p-4">
            <h3 className="m-0 mb-1.5 text-base font-semibold">
              <code>{p.pkg}</code>
            </h3>
            <p className="m-0 mb-3 text-sm text-mute">{p.whatKey ? t(p.whatKey) : p.what}</p>
            <a
              className="inline-flex items-center gap-1.5 text-sm text-acc underline"
              href={p.demo}
            >
              <ExternalLink className="size-4" aria-hidden />
              {t('Site.Gallery.Demo.Action')}
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
