/**
 * SpecCatalog.tsx: the wiki's element reference, generated from the specs and shown with the farm's own content.
 *
 * Where it lives: apps/site, shown under Elements (and under Components when specs of that layer exist).
 * Problem: the wiki used to list components by hand, so it drifted from the builder; and placeholder text
 * ("Button", "Label") made the reference feel like a dummy.
 * What it does: reads BUILTIN_SPECS from @blue-design/specs and draws, per spec, a DocSection: on the left the
 * description, props table, states and accessibility notes; on the right every variant running with blueberry
 * words (see gallery/specFarm.tsx), in the visitor's language.
 * Gotcha: add or change a component in packages/specs, never here; add its farm words in gallery/specFarm.tsx.
 */
import { propRows, type SpecState } from '@blue-design/core';
import { useLocale } from '@blue-design/i18n';
import { BUILTIN_SPECS, localizedSpecCopy, specToReact } from '@blue-design/specs';
import { usePagesT } from './catalog.pages';
import { L } from './farm/domain';
import { DocSection } from './gallery/DocSection';
import { SPEC_FARM } from './gallery/specFarm';
import { useTx } from './gallery/useTx';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const STATES: SpecState[] = ['empty', 'loading', 'error', 'disabled'];
const STATE_NAME = {
  empty: 'Empty',
  loading: 'Loading',
  error: 'Error',
  disabled: 'Disabled',
} as const;

export function SpecCatalog({ layer }: { layer: 'element' | 'component' | 'system' }) {
  const t = useSiteT();
  const pages = usePagesT();
  const x = useTx();
  const lang = useLang();
  const { locale } = useLocale();
  const specs = BUILTIN_SPECS.filter((s) => s.layer === layer);
  if (!specs.length) return null;
  return (
    <section aria-labelledby={`catalogue-${layer}`} className="mt-10">
      <h2 id={`catalogue-${layer}`} className="mb-1 text-xl font-semibold">
        {pages('Site.Elements.Catalogue.Title')}
      </h2>
      <a className="text-sm text-acc underline" href="/design/components.json">
        {t('Site.Catalogue.Json.Label')}
      </a>
      <div className="mt-4 grid min-w-0 gap-8">
        {specs.map((spec) => {
          const copy = localizedSpecCopy(spec, locale === 'fr' ? 'fr' : 'en');
          const farm = SPEC_FARM[spec.id];
          return (
            <DocSection
              key={spec.id}
              name={spec.name}
              origin={`${pages('Site.Elements.Origin.Label')} · ${spec.id}`}
              what={spec.wiki[lang]}
              where={farm ? L(farm.where, lang) : ''}
              appHref={farm?.app ?? '/demo/'}
              facts={
                <>
                  <h4 className="mb-1.5 mt-4 text-sm font-semibold">
                    {t('Site.Catalogue.Props.Title')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full table-fixed text-left text-sm">
                      <thead>
                        <tr className="text-mute">
                          <th scope="col" className="pr-3 font-medium">
                            {t('Site.Catalogue.Name.Label')}
                          </th>
                          <th scope="col" className="pr-3 font-medium">
                            {t('Site.Catalogue.Type.Label')}
                          </th>
                          <th scope="col" className="font-medium">
                            {t('Site.Catalogue.Default.Label')}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {propRows(spec).map((r) => (
                          <tr key={r.name} className="border-t border-line align-top">
                            <td className="py-1 pr-3 [overflow-wrap:anywhere]">
                              <code>{r.name}</code>
                            </td>
                            <td className="py-1 pr-3 text-mute [overflow-wrap:anywhere]">
                              {r.type}
                            </td>
                            <td className="py-1 [overflow-wrap:anywhere]">
                              <code>{String(r.default)}</code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h4 className="mb-1.5 mt-4 text-sm font-semibold">
                    {t('Site.Catalogue.States.Title')}
                  </h4>
                  <dl className="m-0 grid gap-x-3 text-sm sm:grid-cols-[6rem_1fr]">
                    {STATES.map((s) => (
                      <div key={s} className="contents">
                        <dt className="text-mute">{t(`Site.State.${STATE_NAME[s]}`)}</dt>
                        <dd className="m-0">{copy.states[s]}</dd>
                      </div>
                    ))}
                  </dl>
                  <h4 className="mb-1.5 mt-4 text-sm font-semibold">
                    {t('Site.Catalogue.Accessibility.Title')}
                  </h4>
                  <ul className="m-0 list-disc pl-5 text-sm">
                    {copy.a11y.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </>
              }
            >
              <div className="flex flex-wrap items-start gap-4">
                {spec.variants.map((v) => (
                  <figure
                    key={v.id}
                    className="m-0 flex min-w-0 flex-col items-start gap-1"
                    title={copy.variantNote(v.id, v.note)}
                  >
                    {specToReact(
                      spec,
                      { ...(v.props as Record<string, unknown>), ...farm?.props(x) },
                      farm?.children?.(x),
                    )}
                    <figcaption className="text-xs text-mute">{v.name}</figcaption>
                  </figure>
                ))}
              </div>
            </DocSection>
          );
        })}
      </div>
    </section>
  );
}
