/**
 * FeatureDemos.tsx: four small live demos for features that had no demo yet.
 *
 * Where it lives: apps/demo/src, mounted as sections of the Showcase page (/design/demo).
 * Problem: a feature the user cannot try is a feature they cannot trust. These sections make the
 * share card, the themed scrollbars, fuzzy search and the undo window visible and usable.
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
import { useDemosT } from './catalog.demos';
import { UndoQueue } from './undoQueue';

const SAMPLE_ITEMS: { fr: string; en: string; tags: string }[] = [
  { fr: 'Tableau de bord', en: 'Dashboard', tags: 'accueil home' },
  { fr: 'Réglages du son', en: 'Audio settings', tags: 'musique sound' },
  { fr: 'Calendrier des événements', en: 'Event calendar', tags: 'agenda date' },
  { fr: 'Carte des fichiers', en: 'File map', tags: 'dossiers folders' },
  { fr: 'Éditeur de thème', en: 'Theme editor', tags: 'couleurs colors' },
  { fr: 'Historique des changements', en: 'Change history', tags: 'undo annuler' },
];

export function ShareCardDemo() {
  const t = useDemosT();
  const lang = useLang();
  // The same card and tags the build writes for this page (share-pages.mjs): the demo shows the real output.
  const card = pageCardText('demo', lang);
  const svg = renderPanel({ ...card, app: 'Blue Design', colors: darkSkin });
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const tags = metaToHtml(pageMeta('/design', 'demo', lang));

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-mute">{t('Demo.Features.Share.Description')}</p>
      <img
        src={src}
        alt={card.title}
        width={1200}
        height={630}
        className="aspect-[1200/630] w-full max-w-xl rounded-blue-design"
      />
      <details>
        <summary className="cursor-pointer text-sm text-mute">
          {t('Demo.Features.Share.Title')}
        </summary>
        <pre className="mt-2 max-h-48 overflow-auto rounded-blue-design bg-surface p-3 text-xs whitespace-pre-wrap break-all">
          {tags}
        </pre>
      </details>
    </div>
  );
}

export function ScrollbarDemo() {
  const t = useDemosT();
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 text-sm text-mute">{t('Demo.Features.Scrollbar.Description')}</p>
      <ul className="m-0 max-h-56 w-full list-none overflow-auto rounded-blue-design bg-surface p-3">
        {Array.from({ length: 40 }, (_, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed demo list
            key={i}
            className="border-b border-line py-1.5 text-sm last:border-0"
          >
            {t('Demo.Features.Scrollbar.Item.Label', { n: i + 1 })}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FuzzyDemo() {
  const t = useDemosT();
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
      <p className="m-0 text-sm text-mute">{t('Demo.Features.Fuzzy.Description')}</p>
      <SearchBox value={query} onChange={setQuery} lang={lang} />
      <ul className="m-0 w-full list-none p-0">
        {shown.length === 0 ? (
          <li className="text-sm text-mute">{t('Demo.Features.Fuzzy.Empty')}</li>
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

const START_ITEMS = ['Brouillon A', 'Brouillon B', 'Brouillon C'];

export function UndoDemo() {
  const t = useDemosT();
  const queue = useRef(new UndoQueue(6000));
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
      <p className="m-0 text-sm text-mute">{t('Demo.Features.Undo.Description')}</p>
      <ul className="m-0 w-full list-none p-0">
        {items.length === 0 ? (
          <li className="text-sm text-mute">{t('Demo.Features.Undo.Empty')}</li>
        ) : (
          items.map((name) => (
            <li key={name} className="flex items-center justify-between gap-3 py-1 text-sm">
              <span>{name}</span>
              <Button
                variant="ghost"
                icon={<Trash2 size={14} aria-hidden />}
                onClick={() => remove(name)}
              >
                {t('Demo.Features.Undo.Delete.Action')}
              </Button>
            </li>
          ))
        )}
      </ul>
      {pending.map((name) => (
        <div
          key={name}
          role="status"
          className="flex items-center justify-between gap-3 rounded-blue-design bg-surface p-3 text-sm"
        >
          <span>{t('Demo.Features.Undo.Deleted.Status', { name })}</span>
          <Button
            variant="primary"
            icon={<Undo2 size={14} aria-hidden />}
            onClick={() => undo(name)}
          >
            {t('Demo.Features.Undo.Revert.Action')}
          </Button>
        </div>
      ))}
      {items.length === 0 && pending.length === 0 ? (
        <Button
          variant="ghost"
          icon={<RotateCcw size={14} aria-hidden />}
          onClick={() => setItems(START_ITEMS)}
        >
          {t('Demo.Features.Undo.Reset.Action')}
        </Button>
      ) : null}
    </div>
  );
}
