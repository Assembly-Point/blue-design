/**
 * FeatureDemos.tsx: four small live demos for features that had no demo yet.
 *
 * Where it lives: apps/demo/src, mounted as sections of the Showcase page (/design/demo).
 * Problem: a feature the user cannot try is a feature they cannot trust. These sections make the
 * share card, the themed scrollbars, fuzzy search and the undo window visible and usable.
 * What it does: ShareCardDemo previews the link-card art and the tags buildMeta produces.
 * ScrollbarDemo shows a scrollable area in the themed scrollbars. FuzzyDemo ranks a list with
 * rank() as the user types. UndoDemo deletes an item with a six second UndoQueue window.
 * Gotcha: the sample texts are bilingual (fr and en) and follow the language of the page, using
 * the same useLang() as the rest of the commands package.
 */
import { fold, type Lang, rank, SearchBox, useLang } from '@apds/commands';
import { darkSkin, metaToHtml, renderPanel } from '@apds/meta';
import { Button } from '@apds/ui';
import { useEffect, useMemo, useRef, useState } from 'react';
import { UndoQueue } from './undoQueue';

type Text = { fr: string; en: string };

const T = {
  shareTitle: { fr: 'Aperçu de lien', en: 'Link preview' },
  shareHint: {
    fr: 'Carte partagée dans Messenger et Facebook, avec les balises og: et twitter:.',
    en: 'The card shared in Messenger and Facebook, with og: and twitter: tags.',
  },
  scrollTitle: { fr: 'Barres de défilement', en: 'Themed scrollbars' },
  scrollHint: {
    fr: 'Défilez la liste. La barre suit le thème clair ou sombre.',
    en: 'Scroll the list. The bar follows the light or dark theme.',
  },
  fuzzyTitle: { fr: 'Recherche floue', en: 'Fuzzy search' },
  fuzzyHint: {
    fr: 'Tapez une partie d’un mot, avec ou sans accents. Les fautes légères passent.',
    en: 'Type part of a word, with or without accents. Small typos still match.',
  },
  noMatch: { fr: 'Aucun résultat', en: 'No match' },
  undoTitle: { fr: 'Annuler une suppression', en: 'Undo a delete' },
  undoHint: {
    fr: 'La suppression est réelle après six secondes. Annulez avant pour la reprendre.',
    en: 'The delete becomes final after six seconds. Undo before that to bring it back.',
  },
  deleted: { fr: 'Supprimé', en: 'Deleted' },
  undo: { fr: 'Annuler', en: 'Undo' },
  empty: { fr: 'Liste vide', en: 'Empty list' },
  restart: { fr: 'Remettre la liste', en: 'Reset list' },
};

const pick = (t: Text, lang: Lang) => t[lang];

const SAMPLE_ITEMS: { fr: string; en: string; tags: string }[] = [
  { fr: 'Tableau de bord', en: 'Dashboard', tags: 'accueil home' },
  { fr: 'Réglages du son', en: 'Audio settings', tags: 'musique sound' },
  { fr: 'Calendrier des événements', en: 'Event calendar', tags: 'agenda date' },
  { fr: 'Carte des fichiers', en: 'File map', tags: 'dossiers folders' },
  { fr: 'Éditeur de thème', en: 'Theme editor', tags: 'couleurs colors' },
  { fr: 'Historique des changements', en: 'Change history', tags: 'undo annuler' },
];

const SAMPLE_CARD = {
  title: { fr: 'Assembly Point Design System', en: 'Assembly Point Design System' },
  subtitle: { fr: 'Composants, systèmes et outils', en: 'Components, systems and tools' },
};

export function ShareCardDemo() {
  const lang = useLang();
  const svg = useMemo(
    () =>
      renderPanel({
        title: pick(SAMPLE_CARD.title, lang),
        subtitle: pick(SAMPLE_CARD.subtitle, lang),
        app: 'APDS',
        colors: darkSkin,
      }),
    [lang],
  );
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const tags = metaToHtml({
    app: 'APDS',
    description:
      lang === 'fr'
        ? 'Un système de design pour toutes les applications Assembly Point.'
        : 'A design system shared by every Assembly Point app.',
    url: 'https://alderoberge.com/design/demo',
    image: {
      url: 'https://alderoberge.com/design/demo/og.png',
      alt: pick(SAMPLE_CARD.title, lang),
    },
    locale: lang === 'fr' ? 'fr_CA' : 'en_CA',
  });

  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 text-sm text-mute">{pick(T.shareHint, lang)}</p>
      <img
        src={src}
        alt={pick(SAMPLE_CARD.title, lang)}
        width={1200}
        height={630}
        className="aspect-[1200/630] w-full max-w-xl rounded-apds"
      />
      <details>
        <summary className="cursor-pointer text-sm text-mute">{pick(T.shareTitle, lang)}</summary>
        <pre className="mt-2 max-h-48 overflow-auto rounded-apds bg-surface p-3 text-xs whitespace-pre-wrap break-all">
          {tags}
        </pre>
      </details>
    </div>
  );
}

export function ScrollbarDemo() {
  const lang = useLang();
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 text-sm text-mute">{pick(T.scrollHint, lang)}</p>
      <ul className="m-0 max-h-56 w-full list-none overflow-auto rounded-apds bg-surface p-3">
        {Array.from({ length: 40 }, (_, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed demo list
            key={i}
            className="border-b border-line py-1.5 text-sm last:border-0"
          >
            {lang === 'fr' ? `Élément ${i + 1}` : `Item ${i + 1}`}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FuzzyDemo() {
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
      <p className="m-0 text-sm text-mute">{pick(T.fuzzyHint, lang)}</p>
      <SearchBox value={query} onChange={setQuery} lang={lang} />
      <ul className="m-0 w-full list-none p-0">
        {shown.length === 0 ? (
          <li className="text-sm text-mute">{pick(T.noMatch, lang)}</li>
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
  const lang = useLang();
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
      <p className="m-0 text-sm text-mute">{pick(T.undoHint, lang)}</p>
      <ul className="m-0 w-full list-none p-0">
        {items.length === 0 ? (
          <li className="text-sm text-mute">{pick(T.empty, lang)}</li>
        ) : (
          items.map((name) => (
            <li key={name} className="flex items-center justify-between gap-3 py-1 text-sm">
              <span>{name}</span>
              <Button variant="ghost" onClick={() => remove(name)}>
                {lang === 'fr' ? 'Supprimer' : 'Delete'}
              </Button>
            </li>
          ))
        )}
      </ul>
      {pending.map((name) => (
        <div
          key={name}
          role="status"
          className="flex items-center justify-between gap-3 rounded-apds bg-surface p-3 text-sm"
        >
          <span>
            {pick(T.deleted, lang)}: {name}
          </span>
          <Button variant="primary" onClick={() => undo(name)}>
            {pick(T.undo, lang)}
          </Button>
        </div>
      ))}
      {items.length === 0 && pending.length === 0 ? (
        <Button variant="ghost" onClick={() => setItems(START_ITEMS)}>
          {pick(T.restart, lang)}
        </Button>
      ) : null}
    </div>
  );
}
