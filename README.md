# Assembly Point Design System (APDS)

Un seul cadre d’interface réutilisable pour toutes les applications Assembly Point : des icônes aux interfaces complètes.
En ligne, mis à jour à chaque push : https://alderoberge.com/design

**Couches :** Philosophie, Éléments (cercle, carré, triangle, texte, icône), Composants, Systèmes.
**Technologie :** Web Components natifs en TypeScript, utilisables par n’importe quelle application. Icônes de `vvd-icons`.
**Couverture :** [`site/roadmap.json`](site/roadmap.json) liste tout ce que le système doit offrir.

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node scripts/build.mjs; npx serve dist
```

Déploiement : push sur `main` (route Cloudflare Worker `alderoberge.com/design*`).
