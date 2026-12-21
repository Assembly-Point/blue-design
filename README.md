<!-- lang -->**Français** · [English](README.en.md)

<p align="center">
  <img src="apps/site/public/brand/blue-design-mark.svg" width="88" alt="Logo de Blue Design">
</p>

<h1 align="center">Blue Design</h1>

<p align="center"><b>Un seul système de design pour toutes les applications Assembly Point.</b><br>
Composants, jetons, wiki et éditeur visuel par glisser-déposer. Le site se bâtit avec ses propres pièces.</p>

<p align="center">
  <a href="https://github.com/Assembly-Point/blue-design/actions/workflows/ci.yml"><img src="https://github.com/Assembly-Point/blue-design/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/Assembly-Point/blue-design/actions/workflows/deploy.yml"><img src="https://github.com/Assembly-Point/blue-design/actions/workflows/deploy.yml/badge.svg" alt="Déploiement"></a>
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Cloudflare-Workers-f38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
</p>

<p align="center">
  <a href="https://alderoberge.com/design/"><b>Ouvrir le site</b></a> ·
  <a href="https://alderoberge.com/design/components/">Composants</a> ·
  <a href="https://alderoberge.com/design/demo/">Démo</a> ·
  <a href="https://alderoberge.com/design/builder/">Éditeur visuel</a> ·
  <a href="https://alderoberge.com/design/api/docs">API</a> ·
  <a href="https://alderoberge.com/design/roadmap/">Feuille de route</a> ·
  <a href="CHANGELOG.md">Nouveautés</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/home-dark.png">
    <img src="docs/images/readme/home-light.png" width="860" alt="L’accueil de Blue Design : la navigation à gauche, la recherche Ctrl+K et les sections du système">
  </picture>
</p>

## En un coup d’œil

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/components-dark.png">
        <img src="docs/images/readme/components-light.png" alt="La page Composants : chaque composant avec ses variantes et ses états">
      </picture>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/demo-dark.png">
        <img src="docs/images/readme/demo-light.png" alt="La démo : une vraie application bâtie avec les composants">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>Composants</b> : chaque variante et chaque état, en vrai.</sub></td>
    <td align="center"><sub><b>Démo</b> : une application complète, et le banc d’essai.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/readme/builder.png" alt="L’éditeur visuel : des pièces glissées sur un canevas, avec les thèmes en haut"></td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/roadmap-dark.png">
        <img src="docs/images/readme/roadmap-light.png" alt="La feuille de route : tout ce que le système doit offrir, avec les votes">
      </picture>
    </td>
  </tr>
  <tr>
    <td align="center"><sub><b>Éditeur visuel</b> : glissez, déposez, exportez en JSON.</sub></td>
    <td align="center"><sub><b>Feuille de route</b> : tout ce qui reste à bâtir, ouvert au vote.</sub></td>
  </tr>
</table>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/home-phone-dark.png">
    <img src="docs/images/readme/home-phone-light.png" width="200" alt="L’accueil sur un téléphone">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/components-phone-dark.png">
    <img src="docs/images/readme/components-phone-light.png" width="200" alt="Les composants sur un téléphone">
  </picture>
  &nbsp;
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/demo-phone-dark.png">
    <img src="docs/images/readme/demo-phone-light.png" width="200" alt="La démo sur un téléphone">
  </picture>
  <br><sub>Pensé pour le téléphone d’abord. Les images suivent votre thème GitHub, clair ou sombre.</sub>
</p>

## Ce que chaque composant garantit

- **Tous les états** : vide, chargement, erreur, succès et désactivé, dessinés et montrés.
- **Clair, sombre et thèmes** : des jetons `--ap-*`, des habillages complets et un filtre jaune.
- **Français et anglais** : français québécois d’abord, typographie comprise.
- **Mobile parfait** : chaque panneau se redimensionne au doigt et s’empile sur téléphone.
- **Des icônes sur chaque bouton**, un **menu contextuel** au clic droit, des **fenêtres** plutôt que des changements de page.
- **Hors ligne d’abord** : prédiction côté client, file de synchronisation et réconciliation avec le serveur.
- **Mode économie** : un appareil peu puissant allège les animations et la 3D, toujours réversible.
- **Aperçus de liens** : chaque page partagée affiche une belle carte (`og:` et `twitter:`).
- **Tout est dans l’URL** : page, onglet, filtre et élément ouvert se partagent par un lien.

La lentille de design, dans le menu, nomme chaque composant directement sur la page. La liste complète vit dans [`site/roadmap.json`](site/roadmap.json).

## Pour commencer

Il vous faut Node.js 22 ou plus récent.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; npm install; npm run dev
```

Le site s’ouvre sur http://localhost:5174/design/ (démo sur `/design/demo`) et l’API sur http://localhost:8787/design/api/docs.

Pour voir la version de production :

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Les autres applications lisent déjà le catalogue sans code : [`components.json`](https://alderoberge.com/design/components.json), généré à partir des spécifications.

## Commandes

| Commande                 | Ce qu’elle fait                                                                |
| ------------------------ | ------------------------------------------------------------------------------ |
| `npm run dev`            | Le site et le Worker ensemble, avec rechargement à chaud                       |
| `npm run build`          | Construit le site complet dans `dist/`                                         |
| `npm run check`          | Lint, types, tests, couches et budgets de taille : ce que le déploiement exige |
| `npm test`               | Tests unitaires (Vitest)                                                       |
| `npm run test:e2e`       | Tests de bout en bout (Playwright)                                             |
| `npm run build:packages` | Construit chaque paquet en ESM avec ses types                                  |

## Paquets

Un paquet n’importe que des couches **plus basses** que la sienne; `scripts/check-layers.mjs` l’impose en CI. Détails dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

| Couche      | Paquets                                                              | Rôle                                                                            |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Fondations  | [`core`](packages/core/README.md), [`i18n`](packages/i18n/README.md) | Schémas Zod, synchronisation hors ligne, stockage, traduction                   |
| Jetons      | `tokens`, `variants`                                                 | Couleurs, espacements, habillages et registre des variantes                     |
| Primitives  | `ui`, `system-client`, `meta`                                        | Boutons, fenêtres, thème, recherche floue, client d’API typé, cartes de partage |
| Fonctions   | `commands`, `audio`, `systems`                                       | Palette de commandes et clic droit, son, systèmes partagés                      |
| Vues        | `feedback`, [`data`](packages/data/README.md)                        | Notifications, boîte de réception, tableaux, kanban, calendrier, gantt          |
| Adaptation  | [`adaptive`](packages/adaptive/README.md)                            | Mode économie et niveaux de qualité                                             |
| Composition | `charts`, `three`, [`shell`](packages/shell/README.md)               | Graphiques, 3D (React Three Fiber), la coque de chaque application              |

## Arborescence

```text
apps/site      le wiki et le site, sur /design
apps/demo      la démo complète et le banc d’essai, sur /design/demo
apps/builder   l’éditeur visuel par glisser-déposer
packages/*     les paquets @blue-design/* ci-dessus
worker/        l’API Hono sur Cloudflare Workers, sur /design/api
site/          roadmap.json et les fichiers statiques
docs/          architecture, paquets, publication, études
handoffs/      un fichier par tâche, pour les humains et les agents
```

## Pile technique

React, Vite et Tailwind CSS en TypeScript · Hono sur Cloudflare Workers (Zod, OpenAPI avec Scalar) · D1 et Drizzle, KV, R2 · TanStack Query et Zustand · TanStack Router · Three.js par React Three Fiber · Vitest et Playwright · Biome · Lexend, hébergée localement · icônes de `vvd-icons`.

## Contribuer

Plusieurs agents et humains travaillent ici en même temps. Chaque changement passe par sa propre branche et une demande de fusion; la fusion dans `main` déclenche le déploiement sur `alderoberge.com/design`. Lisez [AGENTS.md](AGENTS.md) avant la première modification, et ajoutez une ligne à [CHANGELOG.md](CHANGELOG.md) pour tout changement visible.

Les données d’exemple sont fictives : une bleuetière. Les champs, les tartes et les acheteurs viennent de `apps/site/src/farm/domain.ts` et ne sont jamais chargés d’un serveur.

<p align="center"><sub>Règle numéro un du manuel : utilisez votre propre produit.</sub></p>
