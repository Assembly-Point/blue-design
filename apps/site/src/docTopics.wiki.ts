/**
 * docTopics.wiki.ts: the wiki topics, the concepts of Blue Design explained through Ferme Bleuet.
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
      fr: 'Pourquoi Biscuit goûte chaque lot, et pourquoi ce guide est écrit avec les composants qu’il décrit.',
      en: 'Why Biscuit tastes every batch, and why this handbook is built with the components it describes.',
    },
    body: {
      fr: [
        'L’outil qui cultive les bleuets est fait avec le système de design qu’il présente. Chaque table de cette ferme est un DataTable, chaque carte du tableau de bord est un composant de la bibliothèque et la page que vous lisez vit dans le même éditeur Documents que le journal de champ. Si un composant est pénible ici, il l’est partout, et on le répare avant de le livrer.',
        'Cela donne trois habitudes. Un composant n’entre dans Blue Design que s’il travaille déjà dans Bleuet. Une démonstration n’est jamais une maquette : elle utilise les vraies données de la ferme et les vraies pièces. Et la lentille de conception, dans le menu, montre à tout moment quelle pièce travaille où.',
        'Voyez-le plus bas : la carte de Biscuit attend en Révision dans le tableau de la ferme. Déplacez-la vers Fait avec les flèches du clavier, ou glissez-la. C’est le composant Kanban, tel qu’il est livré.',
      ],
      en: [
        'The tool that grows the blueberries is built with the design system it presents. Every table on this farm is a DataTable, every card on the dashboard is a library component, and the page you are reading lives in the same Documents editor as the field journal. If a component is a pain here, it is a pain everywhere, and we fix it before it ships.',
        'That gives three habits. A component only joins Blue Design once it already works in Bleuet. A demo is never a mock-up: it uses the farm’s real data and the real parts. And the design lens, in the menu, shows at any moment which part is doing what.',
        'See it below: Biscuit’s card waits in Review on the farm board. Move it to Done with the arrow keys, or drag it. It is the Kanban component, exactly as shipped.',
      ],
    },
    snippets: [
      {
        id: 'dog-card',
        caption: {
          fr: 'La carte de Biscuit : un élément de tableau, rien de plus.',
          en: 'Biscuit’s card: a board item, nothing more.',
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
    subtitle: { fr: 'Un bleuet est un cercle', en: 'A berry is a circle' },
    summary: {
      fr: 'Cercle, carré, triangle, texte et icône : les cinq formes, avec la ferme comme modèle.',
      en: 'Circle, square, triangle, text and icon: the five shapes, with the farm as the model.',
    },
    body: {
      fr: [
        'Un élément est la plus petite forme du système, et il y en a cinq. Le cercle est le point : un bleuet, un arbuste sur la carte, une personne. Le carré est le cadre : la caisse de cueillette, une carte, une cellule de table. Le triangle est la direction : la flèche qui déplie une section, l’avertissement de gel. Le texte porte le sens, et l’icône parle avant lui.',
        'Tout composant se bâtit avec ces éléments. Une tarte dans la table est un carré (la ligne) qui contient un cercle (la pastille de cuisson), du texte (le nom) et une icône (le four). Ne dessinez pas une forme nouvelle quand un élément suffit : c’est ce qui garde l’outil cohérent d’une page à l’autre.',
        'Les cinq formes sont ci-dessous, côte à côte. Chacune tient en une ligne de code, et chacune lit ses couleurs dans les jetons.',
      ],
      en: [
        'An element is the smallest shape in the system, and there are five. The circle is the point: a berry, a bush on the map, a person. The square is the frame: the picking crate, a card, a table cell. The triangle is direction: the arrow that unfolds a section, the frost warning. Text carries the meaning, and the icon speaks before it.',
        'Every component is built from these elements. A pie in the table is a square (the row) holding a circle (the bake dot), text (the name) and an icon (the oven). Do not draw a new shape when an element does the job: that is what keeps the tool consistent from page to page.',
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
    subtitle: { fr: 'La table des tartes', en: 'The pie table' },
    summary: {
      fr: 'Boutons, fenêtres, tables et tableaux : des éléments combinés pour un seul travail.',
      en: 'Buttons, dialogs, tables and boards: elements combined for one job.',
    },
    body: {
      fr: [
        'Un composant est un ensemble d’éléments qui fait un travail : un bouton, un menu, un champ, une fenêtre, une table. Chacun existe en plusieurs variantes et la meilleure reste. Le bon exemple, à la ferme, est la table des tartes : un DataTable qui trie, filtre et se modifie sur place.',
        'Les règles valent pour tous. Chaque bouton porte une icône. L’action principale est à droite dans une fenêtre, et le bouton de fermeture est loin du bord. Un clic droit ouvre un menu. On ne change pas de page pour une question : on ouvre une fenêtre par-dessus, comme « Cueillir le champ 3 maintenant ? ».',
        'La table ci-dessous est la vraie : cliquez un en-tête pour trier, cherchez « érable ». Elle retient la largeur de vos colonnes d’une visite à l’autre. Le bouton, juste après, ouvre la fenêtre type.',
      ],
      en: [
        'A component is a set of elements that does one job: a button, a menu, an input, a dialog, a table. Each one ships in several variants and the best one stays. The best example on the farm is the pie table: a DataTable that sorts, filters and edits in place.',
        'The rules apply to all of them. Every button carries an icon. In a dialog the primary action sits on the right and the close button sits far from the edge. A right-click opens a menu. We do not change page for a question: we open a dialog on top, like “Harvest field 3 now?”.',
        'The table below is the real one: click a header to sort, search for “maple”. It remembers your column widths between visits. The button right after it opens the model dialog.',
      ],
    },
    snippets: [
      {
        id: 'pie-table',
        caption: {
          fr: 'La table des tartes : trois colonnes, les vraies recettes.',
          en: 'The pie table: three columns, the real recipes.',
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
    subtitle: { fr: 'L’aube et le crépuscule dans le champ', en: 'Dawn and dusk in the field' },
    summary: {
      fr: 'Clair, sombre, habillages, filtre jaune, français et anglais : un seul code, plusieurs lumières.',
      en: 'Light, dark, skins, the yellow filter, French and English: one codebase, many lights.',
    },
    body: {
      fr: [
        'Au champ, la lumière change toute la journée, et l’outil doit rester lisible du lever du soleil à la lampe frontale. Le mode clair est l’aube, le mode sombre est le crépuscule, et auto suit le téléphone. Les habillages changent la forme (arrondis, ombres, bordures) sans toucher à la mise en page.',
        'Le filtre jaune réduit la lumière bleue pour la soirée, quand on fait les comptes après la cueillette. Il ne change ni les jetons ni la disposition : il superpose une couche chaude, réglable et réversible.',
        'La langue suit la même idée : français d’abord, anglais en second, un seul choix dans l’en-tête, retenu d’une visite à l’autre. Essayez les deux lumières ci-dessous : c’est le vrai réglage du site, pas une image.',
      ],
      en: [
        'In the field the light changes all day, and the tool has to stay readable from sunrise to headlamp. Light mode is dawn, dark mode is dusk, and auto follows the phone. Skins change the shape (radius, shadows, borders) without touching the layout.',
        'The yellow filter cuts blue light for the evening, when we do the books after picking. It changes neither the tokens nor the layout: it lays a warm layer on top, adjustable and reversible.',
        'Language follows the same idea: French first, English second, one choice in the header, remembered between visits. Try both lights below: this is the site’s real setting, not a picture.',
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
    subtitle: { fr: 'Pas de signal au fond de la terre', en: 'No signal in the back forty' },
    summary: {
      fr: 'Écrire sur l’appareil d’abord, synchroniser ensuite : la liste de cueillette qui marche sans réseau.',
      en: 'Write to the device first, sync later: the picking list that works without a network.',
    },
    body: {
      fr: [
        'Au fond de la terre, à 800 mètres de la grange, il n’y a pas de signal. La liste de cueillette doit donc marcher sans réseau : on coche une caisse, elle est enregistrée sur l’appareil tout de suite, et elle se synchronise quand le réseau revient. Ce n’est pas un mode spécial, c’est la façon normale de fonctionner.',
        'Le principe a deux moitiés. Les écritures sont optimistes : l’écran montre le résultat à l’instant (prédiction côté client) et le serveur le confirme ensuite (réconciliation). Le stockage passe par `registerKey`, qui déclare chaque clé une seule fois, pour que « exporter mes données » et « tout supprimer » la retrouvent sans code de plus.',
        'Essayez : coupez le réseau avec l’interrupteur, cueillez trois caisses, puis remettez le réseau. Les opérations en attente sont comptées en clair, et rien n’est perdu. Rechargez la page : les caisses déjà cueillies sont toujours là.',
      ],
      en: [
        'In the back forty, 800 metres from the barn, there is no signal. The picking list has to work without a network: you tick a crate, it is saved on the device right away, and it syncs when the network returns. This is not a special mode, it is the normal way to work.',
        'The principle has two halves. Writes are optimistic: the screen shows the result at once (client-side prediction) and the server confirms it afterwards (reconciliation). Storage goes through `registerKey`, which declares each key once, so “export my data” and “delete everything” find it with no extra code.',
        'Try it: switch the network off, pick three crates, then switch it back on. Pending operations are counted in plain sight, and nothing is lost. Reload the page: the crates already picked are still there.',
      ],
    },
    snippets: [
      {
        id: 'picked-crates',
        caption: {
          fr: 'Une clé déclarée une fois : exportable, supprimable, synchronisée entre onglets.',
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
