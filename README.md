# Bleuet

L’outil pour cultiver le bleuet, du rang à la tarte, bâti avec le système de design qu’il présente.
En ligne, mis à jour à chaque fusion : https://alderoberge.com/design

Bleuet est la plateforme de la Ferme Bleuet (Saint-Félicien, Lac-Saint-Jean). Elle suit les champs, les cueillettes, les tâches, les fournées de tartes et les acheteurs. Le site est aussi la vitrine de **Blue Design**, le système de design de toutes les applications Assembly Point : chaque composant y est montré, et travaille vraiment dans l’outil. La lentille de design, dans le menu, nomme chaque composant directement sur la page.

**Couches :** Éléments (cercle, carré, triangle, texte, icône), Composants.
**Technologie :** React + Vite + Tailwind en TypeScript, avec Hono sur Cloudflare Workers. Icônes de `vvd-icons`.
**Couverture :** [`site/roadmap.json`](site/roadmap.json) liste tout ce que le système doit offrir.
**Données :** la ferme est fictive. Les champs, les tartes et les acheteurs viennent de `apps/site/src/farm/domain.ts` et ne sont jamais chargés d’un serveur.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Déploiement : chaque changement passe par une demande de fusion; la fusion dans `main` déclenche le déploiement (route Cloudflare Worker `alderoberge.com/design*`).

Règle numéro un du manuel : utilisez votre propre produit. Biscuit, notre golden retriever et responsable de l’assurance qualité, goûte une baie de chaque lot avant l’expédition.
