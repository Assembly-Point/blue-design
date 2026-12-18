/**
 * DocFacts.tsx: the props table, variants and states of one component, for the left column of a DocSection.
 *
 * Where it lives: apps/site/src/gallery.
 * Problem: a reader needs the contract of a component (what to pass, which looks, which states) next to the demo.
 * What it does: three small blocks, drawn only when the entry has them, with wording from the site catalogues.
 */
import { useSiteT } from '../i18n';
import type { ComponentDoc } from './types';

const STATE_KEY = {
  empty: 'Site.State.Empty',
  loading: 'Site.State.Loading',
  error: 'Site.State.Error',
  disabled: 'Site.State.Disabled',
} as const;

const Chip = ({ children }: { children: string }) => (
  <li className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-xs">{children}</li>
);

export function DocFacts({ doc }: { doc: ComponentDoc }) {
  const t = useSiteT();
  return (
    <>
      {doc.props.length ? (
        <>
          <h4 className="mb-1.5 mt-4 text-sm font-semibold">{t('Site.Catalogue.Props.Title')}</h4>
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
                {doc.props.map(([name, type, fallback]) => (
                  <tr key={name} className="border-t border-line align-top">
                    <td className="py-1 pr-3 [overflow-wrap:anywhere]">
                      <code>{name}</code>
                    </td>
                    <td className="py-1 pr-3 text-mute [overflow-wrap:anywhere]">
                      <code>{type}</code>
                    </td>
                    <td className="py-1 [overflow-wrap:anywhere]">
                      {fallback ? <code>{fallback}</code> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
      {doc.variants?.length ? (
        <>
          <h4 className="mb-1.5 mt-4 text-sm font-semibold">
            {t('Site.Catalogue.Variants.Title')}
          </h4>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {doc.variants.map((v) => (
              <Chip key={v}>{v}</Chip>
            ))}
          </ul>
        </>
      ) : null}
      {doc.states?.length ? (
        <>
          <h4 className="mb-1.5 mt-4 text-sm font-semibold">{t('Site.Catalogue.States.Title')}</h4>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {doc.states.map((s) => (
              <Chip key={s}>{t(STATE_KEY[s])}</Chip>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}
