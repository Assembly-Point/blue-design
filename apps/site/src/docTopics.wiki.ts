/**
 * docTopics.wiki.ts: the wiki topics, the concepts of Blue Design (dogfooding, elements, components, themes, offline-first).
 *
 * Context: read through docTopics.ts. French first, English with the same paragraph count. Code snippets
 * use real exports of this repo, and several carry a live example that DocLive.tsx draws.
 */
import type { DocTopic } from './docTopics.types';

export const WIKI_TOPICS: DocTopic[] = [
  {
    slug: 'dogfooding',
    group: 'wiki',
    callout: 'dogfood',
    title: { fr: 'Dogfooding', en: 'Dogfooding' },
    subtitle: { fr: 'Règle numéro un', en: 'Rule one' },
    summary: {
      fr: 'Pourquoi chaque composant passe par une vraie application avant d’être livré, et pourquoi ce guide est écrit avec les composants qu’il décrit.',
      en: 'Why every component goes through a real app before it ships, and why this handbook is built with the components it describes.',
    },
    body: {
      fr: [
        'Ce site est fait avec le système de design qu’il présente. Chaque table est un DataTable, chaque carte du tableau de bord est un composant de la bibliothèque et la page que vous lisez vit dans le même éditeur Documents que les exemples. Si un composant est pénible ici, il l’est partout, et on le répare avant de le livrer.',
        'Cela donne trois habitudes. Un composant n’entre dans Blue Design que s’il travaille déjà dans un écran réel du site. Une démonstration n’est jamais une maquette : elle utilise des données d’exemple (une bleuetière fictive) et les vraies pièces. Et la lentille de conception, dans le menu, montre à tout moment quelle pièce travaille où.',
        'Voyez-le plus bas : une carte d’exemple attend en Révision dans un tableau kanban. Déplacez-la vers Fait avec les flèches du clavier, ou glissez-la. C’est le composant Kanban, tel qu’il est livré.',
      ],
      en: [
        'This site is built with the design system it presents. Every table is a DataTable, every card on the dashboard is a library component, and the page you are reading lives in the same Documents editor as the examples. If a component is a pain here, it is a pain everywhere, and we fix it before it ships.',
        'That gives three habits. A component only joins Blue Design once it already works in a real screen of the site. A demo is never a mock-up: it uses sample data (a fictional blueberry farm) and the real parts. And the design lens, in the menu, shows at any moment which part is doing what.',
        'See it below: a sample card waits in Review on a kanban board. Move it to Done with the arrow keys, or drag it. It is the Kanban component, exactly as shipped.',
      ],
    },
    snippets: [
      {
        id: 'dog-card',
        caption: {
          fr: 'Une carte d’exemple (celle de Biscuit) : un élément de tableau, rien de plus.',
          en: 'A sample card (Biscuit’s): a board item, nothing more.',
        },
        lang: 'tsx',
        live: 'dog-kanban',
        code: `import { type BoardItem, Kanban } from '@blue-design/data';
import { useState } from 'react';
import { DOGFOOD } from './farm/domain';

const columns = [
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

export function QaBoard() {
  const [items, setItems] = useState<BoardItem[]>([
    { id: 't9', title: DOGFOOD.title.en, column: 'review', tone: 'acc' },
  ]);
  return <Kanban items={items} columns={columns} onChange={setItems} />;
}`,
      },
    ],
  },
  {
    slug: 'elements',
    group: 'wiki',
    title: { fr: 'Éléments', en: 'Elements' },
    subtitle: { fr: 'Cinq formes de base', en: 'Five basic shapes' },
    summary: {
      fr: 'Cercle, carré, triangle, texte et icône : les cinq formes dont tout composant est fait.',
      en: 'Circle, square, triangle, text and icon: the five shapes every component is made of.',
    },
    body: {
      fr: [
        'Un élément est la plus petite forme du système, et il y en a cinq. Le cercle est le point : une pastille d’état, un marqueur sur la carte, une personne. Le carré est le cadre : une carte, une cellule de table. Le triangle est la direction : la flèche qui déplie une section, un avertissement. Le texte porte le sens, et l’icône parle avant lui.',
        'Tout composant se bâtit avec ces éléments. Une ligne de table est un carré qui contient un cercle (une pastille d’état), du texte (le nom) et une icône. Exemple : une tarte, sa pastille de cuisson, son nom et un four. Ne dessinez pas une forme nouvelle quand un élément suffit : c’est ce qui garde le système cohérent d’une page à l’autre.',
        'Les cinq formes sont ci-dessous, côte à côte. Chacune tient en une ligne de code, et chacune lit ses couleurs dans les jetons.',
      ],
      en: [
        'An element is the smallest shape in the system, and there are five. The circle is the point: a status dot, a marker on the map, a person. The square is the frame: a card, a table cell. The triangle is direction: the arrow that unfolds a section, a warning. Text carries the meaning, and the icon speaks before it.',
        'Every component is built from these elements. A table row is a square holding a circle (a status dot), text (the name) and an icon. Example: a pie, its bake dot, its name and an oven. Do not draw a new shape when an element does the job: that is what keeps the system consistent from page to page.',
        'The five shapes are below, side by side. Each fits in one line of code, and each reads its colours from the tokens.',
      ],
    },
    snippets: [
      {
        id: 'five-shapes',
        caption: {
          fr: 'Les cinq éléments, avec des classes de jetons.',
          en: 'The five elements, with token classes.',
        },
        lang: 'tsx',
        live: 'berry-shapes',
        code: `import { Sprout, Triangle } from 'lucide-react';

export function Berry() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="size-6 rounded-full bg-acc" aria-hidden />
      <span
        className="size-6 rounded-md border border-line bg-panel"
        aria-hidden
      />
      <Triangle className="size-6 text-warn" aria-hidden />
      <Sprout className="size-6 text-ok" aria-hidden />
      <span className="text-sm text-mute">Bluecrop</span>
    </span>
  );
}`,
      },
    ],
  },
  {
    slug: 'components',
    group: 'wiki',
    title: { fr: 'Composants', en: 'Components' },
    subtitle: { fr: 'Des éléments combinés', en: 'Elements combined' },
    summary: {
      fr: 'Boutons, fenêtres, tables et tableaux : des éléments combinés pour un seul travail.',
      en: 'Buttons, dialogs, tables and boards: elements combined for one job.',
    },
    body: {
      fr: [
        'Un composant est un ensemble d’éléments qui fait un travail : un bouton, un menu, un champ, une fenêtre, une table. Chacun existe en plusieurs variantes et la meilleure reste. Le bon exemple est la table de données : un DataTable qui trie, filtre et se modifie sur place (ici, des recettes de tartes fictives).',
        'Les règles valent pour tous. Chaque bouton porte une icône. L’action principale est à droite dans une fenêtre, et le bouton de fermeture est loin du bord. Un clic droit ouvre un menu. On ne change pas de page pour une question : on ouvre une fenêtre par-dessus, comme « Cueillir le champ 3 maintenant ? » dans l’exemple ci-dessous.',
        'La table ci-dessous est la vraie : cliquez un en-tête pour trier, cherchez « érable ». Elle retient la largeur de vos colonnes d’une visite à l’autre. Le bouton, juste après, ouvre la fenêtre type.',
      ],
      en: [
        'A component is a set of elements that does one job: a button, a menu, an input, a dialog, a table. Each one ships in several variants and the best one stays. The best example is the data table: a DataTable that sorts, filters and edits in place (here, fictional pie recipes).',
        'The rules apply to all of them. Every button carries an icon. In a dialog the primary action sits on the right and the close button sits far from the edge. A right-click opens a menu. We do not change page for a question: we open a dialog on top, like “Harvest field 3 now?” in the example below.',
        'The table below is the real one: click a header to sort, search for “maple”. It remembers your column widths between visits. The button right after it opens the model dialog.',
      ],
    },
    snippets: [
      {
        id: 'pie-table',
        caption: {
          fr: 'DataTable : trois colonnes, des recettes de tartes (données fictives).',
          en: 'DataTable: three columns, pie recipes (sample data).',
        },
        lang: 'tsx',
        live: 'pie-table',
        code: `import { type Column, DataTable } from '@blue-design/data';
import { PIES, type PieRecipe } from './farm/domain';

const columns: Column<PieRecipe>[] = [
  { id: 'name', header: 'Pie', accessor: (p) => p.name.en, sortable: true },
  {
    id: 'berries',
    header: 'Berries (g)',
    accessor: (p) => p.berriesG,
    type: 'number',
    sortable: true,
  },
  {
    id: 'price',
    header: 'Price (CAD)',
    accessor: (p) => p.priceCad,
    type: 'number',
    sortable: true,
  },
];

export const PieTable = () => (
  <DataTable
    id="pies"
    rows={PIES}
    columns={columns}
    rowId={(p) => p.id}
    height={260}
  />
);`,
      },
      {
        id: 'harvest-dialog',
        caption: {
          fr: 'La fenêtre type : l’action principale à droite, dans le pied.',
          en: 'The model dialog: the primary action on the right, in the footer.',
        },
        lang: 'tsx',
        live: 'harvest-dialog',
        code: `import { Button, Dialog } from '@blue-design/ui';
import { Scissors } from 'lucide-react';
import { useState } from 'react';

export function HarvestField3() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={<Scissors />} onClick={() => setOpen(true)}>
        Harvest field 3
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Harvest field 3 now?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Not yet
            </Button>
            <Button
              variant="primary"
              icon={<Scissors />}
              onClick={() => setOpen(false)}
            >
              Harvest
            </Button>
          </>
        }
      >
        Rang des Outardes is firm and sweet. Brix 13, Liberty, perfect for pie.
      </Dialog>
    </>
  );
}`,
      },
    ],
  },
  {
    slug: 'themes',
    group: 'wiki',
    title: { fr: 'Thèmes et langue', en: 'Themes and language' },
    subtitle: { fr: 'Une base, plusieurs lumières', en: 'One base, many lights' },
    summary: {
      fr: 'Clair, sombre, habillages, filtre jaune, français et anglais : un seul code, plusieurs lumières.',
      en: 'Light, dark, skins, the yellow filter, French and English: one codebase, many lights.',
    },
    body: {
      fr: [
        'La lumière change toute la journée, et l’interface doit rester lisible du plein soleil à la pièce sombre. Le mode clair et le mode sombre ont chacun leurs valeurs de jetons, et auto suit l’appareil. Les habillages changent la forme (arrondis, ombres, bordures) sans toucher à la mise en page.',
        'Le filtre jaune réduit la lumière bleue pour la soirée. Il ne change ni les jetons ni la disposition : il superpose une couche chaude, réglable et réversible.',
        'La langue suit la même idée : français d’abord, anglais en second, un seul choix dans l’en-tête, retenu d’une visite à l’autre. Essayez les deux thèmes ci-dessous : c’est le vrai réglage du site, pas une image.',
      ],
      en: [
        'The light changes all day, and the interface has to stay readable from full sun to a dark room. Light mode and dark mode each have their own token values, and auto follows the device. Skins change the shape (radius, shadows, borders) without touching the layout.',
        'The yellow filter cuts blue light for the evening. It changes neither the tokens nor the layout: it lays a warm layer on top, adjustable and reversible.',
        'Language follows the same idea: French first, English second, one choice in the header, remembered between visits. Try both themes below: this is the site’s real setting, not a picture.',
      ],
    },
    snippets: [
      {
        id: 'dawn-dusk',
        caption: {
          fr: 'Deux boutons, le vrai réglage du thème.',
          en: 'Two buttons, the real theme setting.',
        },
        lang: 'tsx',
        live: 'dawn-dusk',
        code: `import { useTheme } from '@blue-design/tokens';
import { Button } from '@blue-design/ui';
import { Sunrise, Sunset } from 'lucide-react';

export function DawnDusk() {
  const { resolvedMode, setMode } = useTheme();
  return (
    <div className="flex gap-2">
      <Button
        icon={<Sunrise />}
        pearl={resolvedMode === 'light'}
        onClick={() => setMode('light')}
      >
        Dawn
      </Button>
      <Button
        icon={<Sunset />}
        pearl={resolvedMode === 'dark'}
        onClick={() => setMode('dark')}
      >
        Dusk
      </Button>
    </div>
  );
}`,
      },
    ],
  },
  {
    slug: 'offline-first',
    group: 'wiki',
    title: { fr: 'Hors ligne d’abord', en: 'Offline-first' },
    subtitle: { fr: 'Écrire d’abord sur l’appareil', en: 'Write to the device first' },
    summary: {
      fr: 'Écrire sur l’appareil d’abord, synchroniser ensuite : une liste qui marche sans réseau.',
      en: 'Write to the device first, sync later: a list that works without a network.',
    },
    body: {
      fr: [
        'Un appareil perd parfois le réseau. Une liste doit donc marcher sans réseau : on coche un élément (dans l’exemple, une caisse de bleuets), il est enregistré sur l’appareil tout de suite, et il se synchronise quand le réseau revient. Ce n’est pas un mode spécial, c’est la façon normale de fonctionner.',
        'Le principe a deux moitiés. Les écritures sont optimistes : l’écran montre le résultat à l’instant (prédiction côté client) et le serveur le confirme ensuite (réconciliation). Le stockage passe par `registerKey`, qui déclare chaque clé une seule fois, pour que « exporter mes données » et « tout supprimer » la retrouvent sans code de plus.',
        'Essayez : coupez le réseau avec l’interrupteur, cueillez trois caisses, puis remettez le réseau. Les opérations en attente sont comptées en clair, et rien n’est perdu. Rechargez la page : les caisses déjà cueillies sont toujours là.',
      ],
      en: [
        'A device sometimes loses its network. A list has to work without one: you tick an item (in the example, a crate of blueberries), it is saved on the device right away, and it syncs when the network returns. This is not a special mode, it is the normal way to work.',
        'The principle has two halves. Writes are optimistic: the screen shows the result at once (client-side prediction) and the server confirms it afterwards (reconciliation). Storage goes through `registerKey`, which declares each key once, so “export my data” and “delete everything” find it with no extra code.',
        'Try it: switch the network off, pick three crates, then switch it back on. Pending operations are counted in plain sight, and nothing is lost. Reload the page: the crates already picked are still there.',
      ],
    },
    snippets: [
      {
        id: 'picked-crates',
        caption: {
          fr: 'Une clé déclarée une fois : exportable, supprimable, synchronisée entre onglets.',
          en: 'A key declared once: exportable, deletable, synced between tabs.',
        },
        lang: 'ts',
        live: 'offline-picking',
        code: `import { registerKey } from '@blue-design/core/storage';

/** Crates picked today, kept on the device until the sync sends them. */
export const pickedCrates = registerKey<string[]>({
  key: 'bleuet:picking:crates',
  version: 1,
  label: 'Crates picked',
  fallback: [],
  format: 'json',
});

pickedCrates.update((list) => [...list, 'rang-3-crate-12']);`,
      },
    ],
  },
];
