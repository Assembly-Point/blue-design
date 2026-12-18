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
import { useLocale } from '@blue-design/i18n';
import { Button, Dialog } from '@blue-design/ui';
import { BookOpen, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { usePagesT } from './catalog.pages';
import { COMPONENT_DOCS, type ComponentDoc } from './componentDocs';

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
  const { locale } = useLocale();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const [doc, setDoc] = useState<ComponentDoc | null>(null);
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
            <div className="flex flex-wrap items-center gap-4">
              <a
                className="inline-flex items-center gap-1.5 text-sm text-acc underline"
                href={p.demo}
              >
                <ExternalLink className="size-4" aria-hidden />
                {t('Site.Gallery.Demo.Action')}
              </a>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-sm text-acc underline"
                onClick={() => setDoc(COMPONENT_DOCS.find((d) => d.pkg === p.pkg) ?? null)}
              >
                <BookOpen className="size-4" aria-hidden />
                {t('Site.Gallery.Doc.Action')}
              </button>
            </div>
          </article>
        ))}
      </div>
      <Dialog
        open={doc !== null}
        onClose={() => setDoc(null)}
        title={doc?.pkg ?? ''}
        footer={
          <Button
            variant="primary"
            icon={<Check className="size-4" aria-hidden />}
            onClick={() => setDoc(null)}
          >
            {t('Site.Gallery.Doc.Done.Action')}
          </Button>
        }
      >
        {doc && (
          <div className="flex flex-col gap-3">
            <p className="m-0 font-medium">{doc.summary[lang]}</p>
            <p className="m-0 text-sm text-mute">{t('Site.Gallery.Doc.Usage.Label')}</p>
            <pre className="m-0 whitespace-pre-wrap break-words rounded-blue-design-sm bg-fg/5 p-3 font-mono text-sm">
              <code>{doc.usage}</code>
            </pre>
            {doc.body[lang].map((paragraph) => (
              <p key={paragraph} className="m-0 text-mute">
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </Dialog>
    </section>
  );
}
