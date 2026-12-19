/**
 * FeatureDemos.tsx: four small live demos of design-system features, each on the farm.
 *
 * Where it lives: apps/demo/src, mounted as sections of the Showcase page (/design/demo).
 * Problem: a feature the user cannot try is a feature they cannot trust. These sections make the
 * share card (the farm stand page), the themed scrollbars (the crate ledger), fuzzy search (find a page)
 * and the undo window (a discarded crate) visible and usable.
 * What it does: ShareCardDemo previews the link-card art and the tags buildMeta produces.
 * ScrollbarDemo shows a scrollable area in the themed scrollbars. FuzzyDemo ranks a list with
 * rank() as the user types. UndoDemo deletes an item with a six second UndoQueue window.
 * Gotcha: the sample items are bilingual data (fr and en) and follow the language of the page,
 * using the same useLang() as the rest of the commands package. Screen text comes from the catalog.
 */
import { fold, rank, SearchBox, useLang } from '@blue-design/commands';
import { darkSkin, metaToHtml, pageCardText, pageMeta, renderPanel } from '@blue-design/meta';
import { Button } from '@blue-design/ui';
import { RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Ds } from '../farm/xray';
import { useShowcaseT } from './catalog.showcase';
import { UndoQueue } from './undoQueue';

const SAMPLE_ITEMS: { fr: string; en: string; tags: string }[] = [
  { fr: 'Carte des champs', en: 'Field map', tags: 'terrain carte map' },
  { fr: 'Calendrier de la saison', en: 'Season calendar', tags: 'agenda date' },
  { fr: 'Recettes de tartes', en: 'Pie recipes', tags: 'cuisine bake' },
  { fr: 'Registre des cueillettes', en: 'Picking ledger', tags: 'récolte harvest' },
  { fr: 'Journal de champ', en: 'Field journal', tags: 'notes voice' },
  { fr: 'Alertes de gel', en: 'Frost alerts', tags: 'météo weather' },
];

export function ShareCardDemo() {
  const t = useShowcaseT();
  const lang = useLang();
  // The same card and tags the build writes for this page (share-pages.mjs): the demo shows the real output.
  const card = pageCardText('demo', lang);
  const svg = renderPanel({ ...card, app: 'Blue Design', colors: darkSkin });
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const tags = metaToHtml(pageMeta('/design', 'demo', lang));

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-mute">{t('Demo.Showcase.LinkPreview.Description')}</p>
      <Ds name="Meta">
        <img
          src={src}
          alt={card.title}
          width={1200}
          height={630}
          className="aspect-[1200/630] w-full max-w-xl rounded-blue-design"
        />
      </Ds>
      <details>
        <summary className="cursor-pointer text-sm text-mute">
          {t('Demo.Showcase.LinkPreview.Tags.Label')}
        </summary>
        <pre
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard (axe scrollable-region-focusable)
          tabIndex={0}
          className="mt-2 max-h-48 overflow-auto rounded-blue-design bg-panel p-3 text-xs whitespace-pre-wrap break-all"
        >
          {tags}
        </pre>
      </details>
    </div>
  );
}

export function ScrollbarDemo() {
  const t = useShowcaseT();
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 text-sm text-mute">{t('Demo.Showcase.Scrollbars.Description')}</p>
      <Ds name="Scrollbars">
        <ul
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard (axe scrollable-region-focusable)
          tabIndex={0}
          className="m-0 max-h-56 w-full list-none overflow-auto rounded-blue-design bg-panel p-3"
        >
          {Array.from({ length: 40 }, (_, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed demo list
              key={i}
              className="border-b border-line py-1.5 text-sm last:border-0"
            >
              {t('Demo.Showcase.Scrollbars.Item.Label', { n: i + 1 })}
            </li>
          ))}
        </ul>
      </Ds>
    </div>
  );
}

export function FuzzyDemo() {
  const t = useShowcaseT();
  const lang = useLang();
  const [query, setQuery] = useState('');
  const results = useMemo(
    () =>
      rank(
        SAMPLE_ITEMS,
        query,
        (item) => fold(`${item.fr} ${item.en}`),
        (item) => [item.tags],
      ),
    [query],
  );
  const shown = query.trim() ? results.filter((r) => r.score > 0) : results;

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-mute">{t('Demo.Showcase.Fuzzy.Description')}</p>
      <Ds name="SearchBox">
        <SearchBox value={query} onChange={setQuery} lang={lang} />
      </Ds>
      <ul className="m-0 w-full list-none p-0">
        {shown.length === 0 ? (
          <li className="text-sm text-mute">{t('Demo.Showcase.Fuzzy.Empty')}</li>
        ) : (
          shown.map((r) => (
            <li key={r.item.en} className="py-1 text-sm">
              {lang === 'fr' ? r.item.fr : r.item.en}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

// Crates are named by number: the data is the number, the word comes from the catalog.
const START_ITEMS = ['7', '8', '9'];

export function UndoDemo() {
  const t = useShowcaseT();
  const queue = useRef(new UndoQueue(6000));
  const crate = (n: string) => t('Demo.Showcase.Undo.Crate.Label', { n });
  const [items, setItems] = useState<string[]>(START_ITEMS);
  const [pending, setPending] = useState<string[]>([]);

  // Leaving the page commits the deletes still waiting.
  useEffect(() => {
    const q = queue.current;
    return () => q.flush();
  }, []);

  const remove = (name: string) => {
    setItems((prev) => prev.filter((x) => x !== name));
    setPending((prev) => [...prev, name]);
    queue.current.schedule(name, () => setPending((prev) => prev.filter((x) => x !== name)));
  };

  const undo = (name: string) => {
    queue.current.undo(name);
    setPending((prev) => prev.filter((x) => x !== name));
    setItems((prev) => [...prev, name]);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-mute">{t('Demo.Showcase.Undo.Description')}</p>
      <ul className="m-0 w-full list-none p-0">
        {items.length === 0 ? (
          <li className="text-sm text-mute">{t('Demo.Showcase.Undo.Empty')}</li>
        ) : (
          items.map((name) => (
            <li key={name} className="flex items-center justify-between gap-3 py-1 text-sm">
              <span>{crate(name)}</span>
              <Button
                variant="ghost"
                icon={<Trash2 size={14} aria-hidden />}
                onClick={() => remove(name)}
              >
                {t('Demo.Showcase.Undo.Delete.Action')}
              </Button>
            </li>
          ))
        )}
      </ul>
      {pending.map((name) => (
        <div
          key={name}
          role="status"
          className="flex items-center justify-between gap-3 rounded-blue-design bg-panel p-3 text-sm"
        >
          <span>{t('Demo.Showcase.Undo.Deleted.Status', { name: crate(name) })}</span>
          <Button
            variant="primary"
            icon={<Undo2 size={14} aria-hidden />}
            onClick={() => undo(name)}
          >
            {t('Demo.Showcase.Undo.Revert.Action')}
          </Button>
        </div>
      ))}
      {items.length === 0 && pending.length === 0 ? (
        <Button
          variant="ghost"
          icon={<RotateCcw size={14} aria-hidden />}
          onClick={() => setItems(START_ITEMS)}
        >
          {t('Demo.Showcase.Undo.Reset.Action')}
        </Button>
      ) : null}
    </div>
  );
}
