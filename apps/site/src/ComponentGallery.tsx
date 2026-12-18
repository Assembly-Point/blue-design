/**
 * ComponentGallery.tsx: the map of every component package, at the foot of the Components page.
 *
 * Where it lives: apps/site, shown under the component documentation.
 * Problem: a reader who found a component also wants to know which package ships it and where else it runs.
 * What it does: one card per package with what it holds (in the visitor's language) and a link to the demo
 * route where it works. The live components themselves are in gallery/ComponentDocs.tsx.
 * Gotcha: this list is by hand; add a card when a package gains a component, and point `demo` at a route that
 * exists in apps/site/src/demo/routes.tsx.
 */
import { ExternalLink } from 'lucide-react';
import { usePagesT } from './catalog.pages';

type PagesKey = Parameters<ReturnType<typeof usePagesT>>[0];

const PACKAGES: { pkg: string; what: PagesKey; demo: string }[] = [
  { pkg: '@blue-design/ui', what: 'Site.Gallery.Ui.What', demo: '/design/app/operations' },
  { pkg: '@blue-design/data', what: 'Site.Gallery.Pkg.Data.What', demo: '/design/app/kitchen' },
  { pkg: '@blue-design/charts', what: 'Site.Gallery.Pkg.Charts.What', demo: '/design/' },
  {
    pkg: '@blue-design/commands',
    what: 'Site.Gallery.Pkg.Commands.What',
    demo: '/design/app/operations',
  },
  {
    pkg: '@blue-design/feedback',
    what: 'Site.Gallery.Pkg.Feedback.What',
    demo: '/design/app/operations',
  },
  { pkg: '@blue-design/three', what: 'Site.Gallery.Pkg.Three.What', demo: '/design/app/orchard' },
  { pkg: '@blue-design/shell', what: 'Site.Gallery.Pkg.Shell.What', demo: '/design/app/phone' },
  {
    pkg: '@blue-design/systems',
    what: 'Site.Gallery.Pkg.Systems.What',
    demo: '/design/app/picking',
  },
];

export function ComponentGallery() {
  const t = usePagesT();
  return (
    <section aria-labelledby="packages-title">
      <h2 id="packages-title" className="mt-10 mb-2.5 text-xl font-semibold">
        {t('Site.Gallery.Packages.Title')}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
        {PACKAGES.map((p) => (
          <article key={p.pkg} className="rounded-blue-design border border-line bg-panel p-4">
            <h3 className="m-0 mb-1.5 text-base font-semibold">
              <code>{p.pkg}</code>
            </h3>
            <p className="m-0 mb-3 text-sm text-mute">{t(p.what)}</p>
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
    </section>
  );
}
