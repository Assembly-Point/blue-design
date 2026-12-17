/**
 * ComponentGallery.tsx: live controls and the map of every component package, for /components.
 *
 * Where it lives: apps/site, shown under the Components page.
 * Problem: the page only showed buttons, a dropdown and an input, while the system now ships tables,
 * charts, menus, toasts, 3D and more that visitors could not find.
 * What it does: draws the small @apds/ui controls live (switch, slider, popup), then one card per
 * component package with what it holds and a link to where it runs in the demo.
 * Gotcha: this list is by hand; add a card when a package gains a component, and point `demo` at a
 * route that exists in apps/site/src/demo/routes.tsx.
 */
import { Button, Dialog, Slider, Switch } from '@apds/ui';
import { AppWindow, ExternalLink, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSiteT } from './i18n';

const PACKAGES = [
  {
    pkg: '@apds/ui',
    what: 'Site.Gallery.Ui.What',
    demo: '/design/demo/',
  },
  {
    pkg: '@apds/data',
    what: 'Site.Gallery.Data.What',
    demo: '/design/demo/data',
  },
  {
    pkg: '@apds/charts',
    what: 'Site.Gallery.Charts.What',
    demo: '/design/demo/',
  },
  {
    pkg: '@apds/commands',
    what: 'Site.Gallery.Commands.What',
    demo: '/design/demo/',
  },
  {
    pkg: '@apds/feedback',
    what: 'Site.Gallery.Feedback.What',
    demo: '/design/demo/',
  },
  {
    pkg: '@apds/three',
    what: 'Site.Gallery.Three.What',
    demo: '/design/demo/3d',
  },
  {
    pkg: '@apds/shell',
    what: 'Site.Gallery.Shell.What',
    demo: '/design/demo/settings',
  },
  {
    pkg: '@apds/systems',
    what: 'Site.Gallery.Systems.What',
    demo: '/design/demo/sync',
  },
] as const;

export function ComponentGallery() {
  const t = useSiteT();
  const [on, setOn] = useState(true);
  const [volume, setVolume] = useState(60);
  const [open, setOpen] = useState(false);
  return (
    <>
      <h2 className="mt-9 mb-2.5 text-xl font-semibold">{t('Site.Gallery.Controls.Heading')}</h2>
      <div className="flex flex-wrap items-center gap-6 rounded-apds border border-line bg-panel p-5">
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
          {t('Site.Gallery.Popup.Action')}
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('Site.Gallery.Dialog.Title')}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Site.Gallery.Dialog.Cancel.Action')}</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              {t('Site.Gallery.Dialog.Done.Action')}
            </Button>
          </>
        }
      >
        {t('Site.Gallery.Dialog.Body')}
      </Dialog>
      <h2 className="mt-9 mb-2.5 text-xl font-semibold">{t('Site.Gallery.Where.Heading')}</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
        {PACKAGES.map((p) => (
          <article key={p.pkg} className="rounded-apds border border-line bg-panel p-4">
            <h3 className="m-0 mb-1.5 text-base font-semibold">
              <code>{p.pkg}</code>
            </h3>
            <p className="m-0 mb-3 text-sm text-mute">{t(p.what)}</p>
            <a
              className="inline-flex items-center gap-1.5 text-sm text-acc underline"
              href={p.demo}
            >
              <ExternalLink className="size-4" aria-hidden />
              {t('Site.Gallery.Demo.Link')}
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
