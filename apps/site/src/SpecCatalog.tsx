/**
 * SpecCatalog.tsx: the wiki's component reference, generated from the specs.
 *
 * Where it lives: apps/site, shown under Elements and Components.
 * Problem: the wiki used to list components by hand, so it drifted from the builder.
 * What it does: reads BUILTIN_SPECS from @blue-design/specs and draws, per spec, its live variants, a props
 * table (name, type, default), the states and the accessibility notes, in the visitor's language.
 * Gotcha: add or change a component in packages/specs, never here.
 */
import { propRows, type SpecState } from '@blue-design/core';
import { useLocale } from '@blue-design/i18n';
import { BUILTIN_SPECS, localizedSpecCopy, specToReact } from '@blue-design/specs';
import { useSiteT } from './i18n';

const STATES: SpecState[] = ['empty', 'loading', 'error', 'disabled'];
const STATE_NAME = {
  empty: 'Empty',
  loading: 'Loading',
  error: 'Error',
  disabled: 'Disabled',
} as const;

export function SpecCatalog({ layer }: { layer: 'element' | 'component' | 'system' }) {
  const t = useSiteT();
  const { locale } = useLocale();
  const specs = BUILTIN_SPECS.filter((s) => s.layer === layer);
  const lang = locale === 'fr' ? 'fr' : 'en';
  if (!specs.length) return null;
  return (
    <section aria-labelledby={`catalogue-${layer}`} className="mt-10">
      <h2 id={`catalogue-${layer}`} className="mb-1 text-xl font-semibold">
        {t('Site.Catalogue.Title')}
      </h2>
      <a className="text-sm text-acc underline" href="/design/components.json">
        {t('Site.Catalogue.Json.Label')}
      </a>
      <div className="mt-4 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
        {specs.map((spec) => {
          const copy = localizedSpecCopy(spec, lang);
          return (
            <article
              key={spec.id}
              className="min-w-0 rounded-blue-design border border-line bg-panel p-5"
            >
              <h3 className="font-semibold">
                {spec.name} <code className="text-xs text-mute">{spec.id}</code>
              </h3>
              <p className="mb-3 text-mute">{spec.wiki[locale === 'fr' ? 'fr' : 'en']}</p>
              <h4 className="mb-2 text-sm font-semibold">{t('Site.Catalogue.Variants.Title')}</h4>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                {spec.variants.map((v) => (
                  <figure
                    key={v.id}
                    className="m-0 flex flex-col items-start gap-1"
                    title={copy.variantNote(v.id, v.note)}
                  >
                    {specToReact(spec, v.props as Record<string, unknown>)}
                    <figcaption className="text-xs text-mute">{v.name}</figcaption>
                  </figure>
                ))}
              </div>
              <h4 className="mb-2 text-sm font-semibold">{t('Site.Catalogue.Props.Title')}</h4>
              <div className="mb-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-mute">
                      <th scope="col">{t('Site.Catalogue.Name.Label')}</th>
                      <th scope="col">{t('Site.Catalogue.Type.Label')}</th>
                      <th scope="col">{t('Site.Catalogue.Default.Label')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propRows(spec).map((r) => (
                      <tr key={r.name} className="border-t border-line">
                        <td className="pr-3">
                          <code>{r.name}</code>
                        </td>
                        <td className="pr-3">{r.type}</td>
                        <td>
                          <code>{String(r.default)}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h4 className="mb-2 text-sm font-semibold">{t('Site.Catalogue.States.Title')}</h4>
              <dl className="mb-4 grid gap-x-3 text-sm sm:grid-cols-[8rem_1fr]">
                {STATES.map((s) => (
                  <div key={s} className="contents">
                    <dt className="text-mute">{t(`Site.State.${STATE_NAME[s]}`)}</dt>
                    <dd className="m-0">{copy.states[s]}</dd>
                  </div>
                ))}
              </dl>
              <h4 className="mb-2 text-sm font-semibold">
                {t('Site.Catalogue.Accessibility.Title')}
              </h4>
              <ul className="m-0 list-disc pl-5 text-sm">
                {copy.a11y.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
