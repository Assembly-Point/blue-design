/**
 * docTopics.dev.ts: the developer topics: tokens, architecture, API and contributing, told through the farm.
 *
 * Context: read through docTopics.ts. French first, English with the same paragraph count. Snippets use
 * real exports and real commands of this repo (see CLAUDE.md for the branch workflow).
 */
import type { DocTopic } from './docTopics.types';

export const DEV_TOPICS: DocTopic[] = [
  {
    slug: 'tokens',
    group: 'docs',
    title: { fr: 'Jetons de design', en: 'Design tokens' },
    subtitle: { fr: 'La couleur du mûr', en: 'The colour of ripe' },
    summary: {
      fr: 'Les variables CSS --ap-* : des couleurs qui disent l’état de la baie.',
      en: 'The --ap-* CSS variables: colours that tell the state of the berry.',
    },
    body: {
      fr: [
        'Un jeton est une variable CSS qui commence par `--ap-`. Plutôt que d’écrire « bleu foncé », on écrit ce que la couleur veut dire : `--ap-ok` pour la feuille saine, `--ap-warn` pour la baie qui vire, `--ap-danger` pour le gel ou la moisissure, `--ap-info` pour une note, `--ap-accent` pour l’action principale.',
        'Chaque jeton a une valeur claire et une valeur sombre, définies une seule fois avec `light-dark()` dans la feuille de thème de `@blue-design/tokens`. C’est pourquoi un tableau de pH reste lisible à l’aube comme au crépuscule sans une ligne de code de plus.',
        'Règle de la maison : jamais de couleur en dur dans un composant. Lisez le jeton, et le thème, l’habillage et le filtre jaune fonctionnent partout. Les graphiques ont leurs propres jetons, de `--ap-chart-1` à `--ap-chart-8`.',
      ],
      en: [
        'A token is a CSS variable that starts with `--ap-`. Instead of writing “dark blue” we write what the colour means: `--ap-ok` for a healthy leaf, `--ap-warn` for a berry that is turning, `--ap-danger` for frost or mould, `--ap-info` for a note, `--ap-accent` for the primary action.',
        'Each token has a light and a dark value, defined once with `light-dark()` in the `@blue-design/tokens` theme stylesheet. That is why a soil pH table stays readable at dawn and at dusk without one more line of code.',
        'House rule: never hard-code a colour in a component. Read the token and the theme, the skin and the yellow filter work everywhere. Charts have their own tokens, `--ap-chart-1` to `--ap-chart-8`.',
      ],
    },
    snippets: [
      {
        id: 'ripeness',
        caption: {
          fr: 'Quatre états de la baie, quatre jetons.',
          en: 'Four states of the berry, four tokens.',
        },
        lang: 'css',
        live: 'ripe-tokens',
        code: `.berry[data-state='green'] {
  color: var(--ap-ok);
}
.berry[data-state='turning'] {
  color: var(--ap-warn);
}
.berry[data-state='spoiled'] {
  color: var(--ap-danger);
}
.berry[data-state='ripe'] {
  color: var(--ap-accent);
}`,
      },
    ],
  },
  {
    slug: 'architecture',
    group: 'docs',
    title: { fr: 'Architecture', en: 'Architecture' },
    subtitle: { fr: 'Le plan de la ferme', en: 'The farm plan' },
    summary: {
      fr: 'Les paquets, le flux de données, le stockage et la synchronisation.',
      en: 'Packages, data flow, storage and sync.',
    },
    body: {
      fr: [
        'Le dépôt est une ferme à plusieurs champs. Les paquets sont les champs : `packages/ui` pour les composants, `packages/tokens` pour les jetons, `packages/data` pour les tables et les tableaux, `packages/three` pour la 3D, `packages/i18n` pour les langues. L’application (`apps/site`) est la grange où tout est exposé, et `worker/` est la coopérative qui reçoit les commandes.',
        'Les données du serveur passent par TanStack Query, l’état de l’interface par Zustand, et tout le reste est gardé sur l’appareil. Les écritures sont optimistes et la liste de cueillette fonctionne sans réseau : voir Hors ligne d’abord.',
        'Une règle de dépendance garde les champs propres : un paquet n’importe que des paquets plus bas dans la pile, et npm run check le vérifie. Le paquet data peut utiliser ui, mais ui ne connaît pas data.',
      ],
      en: [
        'The repo is a farm with several fields. The packages are the fields: `packages/ui` for components, `packages/tokens` for tokens, `packages/data` for tables and boards, `packages/three` for 3D, `packages/i18n` for languages. The app (`apps/site`) is the barn where everything is on show, and `worker/` is the co-op that takes the orders.',
        'Server data goes through TanStack Query, interface state through Zustand, and everything else is kept on the device. Writes are optimistic and the picking list works without a network: see Offline-first.',
        'A dependency rule keeps the fields clean: a package only imports packages lower in the stack, and `npm run check` enforces it. The data package may use ui, but ui knows nothing of data.',
      ],
    },
    snippets: [
      {
        id: 'layout',
        caption: { fr: 'Les champs du dépôt.', en: 'The fields of the repo.' },
        lang: 'text',
        code: `apds/
  packages/ui       Button, Dialog, Alert, Input...
  packages/tokens   --ap-* variables, skins, light and dark
  packages/data     DataTable, Kanban, Gantt, Documents
  packages/three    3D scenes (React Three Fiber)
  packages/i18n     French and English
  apps/site         this handbook and the live demos
  worker/           Hono API on Cloudflare Workers`,
      },
    ],
  },
  {
    slug: 'api',
    group: 'docs',
    title: { fr: 'API', en: 'API' },
    subtitle: { fr: 'Le registre de la coopérative', en: 'The co-op order book' },
    summary: {
      fr: 'Guide de l’API du Worker, à côté de la référence générée.',
      en: 'A human guide to the Worker API, next to the generated reference.',
    },
    body: {
      fr: [
        'L’API vit sous `/design/api`, sur Cloudflare Workers. Elle prend les commandes de la ferme : l’état de santé du service, les éléments synchronisés, les notifications. Chaque requête est validée avec Zod avant de toucher aux données, et la description OpenAPI est servie par Scalar.',
        'La référence interactive est à `/design/api/docs` : essayez les requêtes là-bas plutôt que dans le code. Le point de santé répond en premier, à `/design/api/health`, avec l’état de la base et du cache.',
      ],
      en: [
        'The API lives under `/design/api`, on Cloudflare Workers. It takes the farm’s orders: service health, synced items, notifications. Every request is validated with Zod before it touches data, and the OpenAPI description is served by Scalar.',
        'The interactive reference is at `/design/api/docs`: try requests there rather than in code. The health endpoint answers first, at `/design/api/health`, with the state of the database and the cache.',
      ],
    },
    snippets: [
      {
        id: 'health',
        caption: { fr: 'Le premier appel à essayer.', en: 'The first call to try.' },
        lang: 'ts',
        code: `interface Health {
  ok: boolean;
  service: string;
  time: number;
  db: boolean;
  kv: boolean;
}

const res = await fetch('/design/api/health');
const health = (await res.json()) as Health;
console.log(health.ok ? 'The co-op is open' : 'The co-op is closed');`,
      },
    ],
  },
  {
    slug: 'contributing',
    group: 'docs',
    title: { fr: 'Contribuer', en: 'Contributing' },
    subtitle: { fr: 'Planter un changement', en: 'Planting a change' },
    summary: {
      fr: 'Comment lancer, tester et livrer un changement.',
      en: 'How to run, test and ship a change.',
    },
    body: {
      fr: [
        'Un changement suit le cycle d’une saison : on plante petit, on vérifie, on récolte. Lancez `npm run check` avant de livrer : il vérifie le typage, le lint, les tests et les règles de la maison, comme l’absence de texte écrit en dur et de clé de stockage hors du registre.',
        'Chaque changement vit sur sa propre branche `agent/<nom>`, dans son propre worktree, et entre par une demande de fusion. Personne ne pousse sur `main`. Les petits changements d’abord : une demande de fusion, une tâche.',
        'Chaque changement visible reçoit une ligne dans `CHANGELOG.md`, en français d’abord, et chaque tâche son fichier dans `handoffs/`. Quand une erreur nous a coûté cher, elle va dans `handoffs/MEMORY.md`, pour qu’elle ne repousse pas.',
      ],
      en: [
        'A change follows the cycle of a season: plant small, check, harvest. Run `npm run check` before you ship: it checks types, lint, tests and the house rules, such as no hard-coded text and no storage key outside the registry.',
        'Each change lives on its own `agent/<name>` branch, in its own worktree, and lands through a pull request. Nobody pushes to `main`. Small changes first: one pull request, one task.',
        'Every visible change gets one line in `CHANGELOG.md`, French first, and every task gets its file in `handoffs/`. When a mistake costs us, it goes in `handoffs/MEMORY.md` so it does not grow back.',
      ],
    },
    snippets: [
      {
        id: 'ship',
        caption: { fr: 'Du plant à la caisse.', en: 'From seedling to crate.' },
        lang: 'bash',
        code: `git fetch origin
git worktree add ../apds-pie-table -b agent/pie-table origin/main
npm run check
gh pr create --fill --base main`,
      },
    ],
  },
];
