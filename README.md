# Blue Design

Blue Design est le système de design de toutes les applications Assembly Point : des composants, des jetons, un wiki et un éditeur visuel par glisser-déposer. Le site s’en sert pour se bâtir lui-même.
En ligne, mis à jour à chaque fusion : https://alderoberge.com/design

Chaque composant est montré dans un écran réel, avec ses variantes, ses états (vide, chargement, erreur), ses thèmes clair et sombre, son mobile et ses deux langues. La lentille de design, dans le menu, nomme chaque composant directement sur la page.

**Couches :** Éléments (cercle, carré, triangle, texte, icône), Composants.
**Technologie :** React + Vite + Tailwind en TypeScript, avec Hono sur Cloudflare Workers. Icônes de `vvd-icons`.
**Couverture :** [`site/roadmap.json`](site/roadmap.json) liste tout ce que le système doit offrir.
**Données :** les exemples sont fictifs (une bleuetière). Les champs, les tartes et les acheteurs viennent de `apps/site/src/farm/domain.ts` et ne sont jamais chargés d’un serveur.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Déploiement : chaque changement passe par une demande de fusion; la fusion dans `main` déclenche le déploiement (route Cloudflare Worker `alderoberge.com/design*`).

Règle numéro un du manuel : utilisez votre propre produit.
