# @blue-design/i18n

Traduction des interfaces : catalogues typés (français d'abord, puis anglais), pluriels, variables, typographie québécoise et sélecteur de langue. English: [README.en.md](./README.en.md).

## La norme (chaque module, chaque agent)

1. **Chaque module garde ses textes, à côté de son code.** Un module (un paquet `packages/*`, une app `apps/*` ou un gros dossier de fonctionnalité) a un `messages.ts` à côté de ses composants. Jamais de catalogue partagé, de paires `{ fr: '', en: '' }` en ligne ni de `lang === 'fr' ? ... : ...`.
2. **Les clés sont un chemin en PascalCase de l'écran jusqu'au texte** : `Menu.Settings.Title`, `Menu.Settings.Description`, `Menu.Settings.Audio.Volume.Title`, `Menu.Settings.Audio.Sfx.Muted`. Le premier segment est la racine du module (`Menu`, `Audio`, `Commands`...). Le dernier dit ce qu'est le texte : `Title`, `Description`, `Label` (contrôle ou aria-label), `Placeholder`, `Tooltip`, `Action` (texte de bouton), `Empty`, `Loading`, `Error`, ou un nom d'état (`Muted`). Une clé n'est jamais aussi le parent d'une autre.
3. **Déclarer une fois, le français d'abord** :

```ts
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const messages = defineMessages(
  {
    'Audio.Mixer.Title': 'Console de mixage',
    'Audio.Mixer.Volume.Title': 'Volume',
    'Audio.Mixer.Sfx.Muted': 'Effets coupés',
    'Audio.Mixer.Tracks.Count': '{n, plural, =0 {Aucune piste} one {# piste} other {# pistes}}',
  },
  {
    'Audio.Mixer.Title': 'Mixer',
    'Audio.Mixer.Volume.Title': 'Volume',
    'Audio.Mixer.Sfx.Muted': 'SFX muted',
    'Audio.Mixer.Tracks.Count': '{n, plural, =0 {No tracks} one {# track} other {# tracks}}',
  },
);

export const { useT, T, t } = createI18n(messages);
registerCatalog('audio', messages); // catalogs.test.ts lit ce registre
```

4. **Utiliser** : `const t = useT(); t('Audio.Mixer.Volume.Title')`, `<T id="..." values={{ n: 3 }} />`, ou `t(locale, key)` hors de React. Un module n'a pas besoin de provider : sans `<I18nProvider>`, il suit `<html lang>`.
5. **L'enregistrer et l'ajouter à `src/catalogs.test.ts`** (nom et racine dans `ROOTS`) : ce test vérifie la parité fr/en, les variables, la forme des clés, la racine et la règle feuille/parent. Un nouveau catalogue ne doit pas figurer dans `PENDING_KEY_RENAME`. Enveloppez l'app une fois dans `<I18nProvider>` et placez un `<LanguageSwitcher variant="dropdown" />` dans l'en-tête.
6. **Règles pour les traducteurs** : une phrase complète par clé, jamais des morceaux concaténés; des variables et des pluriels plutôt que du calcul de chaînes; la clé dit où et quoi, jamais le texte anglais; un texte n'est réutilisé que dans un même écran, sinon deux clés; `fr` d'abord, puis `en`, dans le même ordre.
7. Ajoutez un test de parité : `expect(parityIssues(messages)).toEqual([])` (ou `assertParity(messages)`).

Une clé absente ou en trop dans une des deux langues est une erreur de compilation. Une clé inexistante dans `t('...')` aussi. Le test de parité attrape en plus les textes vides et les variables qui diffèrent entre les langues.

## Syntaxe des textes

- Variable : `{name}`
- Pluriel : `{n, plural, =0 {aucun} one {# chose} other {# choses}}` (en français, 0 et 1 sont au singulier; `#` est le nombre formaté)
- Choix : `{genre, select, f {elle} other {iel}}`

## Typographie québécoise (automatique en français)

Espace insécable avant `:`, aucune espace avant `?` `!` `;`, espaces insécables dans les « guillemets », apostrophe typographique. Écrivez le texte normalement; la correction s'applique au gabarit, jamais aux valeurs insérées.

## Détection de la langue

Ordre : `?lang=` dans l'adresse, choix mémorisé (`localStorage`, clé `ap-lang`), langues du navigateur, puis français. Un changement met à jour l'adresse, la mémoire et `<html lang>`.

## Pour un traducteur (sans programmation)

Ouvrez le fichier `messages.ts` de l'app. Chaque ligne a la forme `'clé': 'texte'`; le premier bloc est le français, le second l'anglais, dans le même ordre. Modifiez seulement le texte entre les apostrophes. Gardez tel quel ce qui est entre accolades (`{name}`, `{n, plural, ...}`) : seuls les mots à l'intérieur des accolades internes se traduisent. Si vous oubliez une ligne, les tests le signalent.

## Trouver les textes oubliés

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node packages/i18n/scripts/find-hardcoded.mjs apps/web/src
```

Liste les textes et attributs (`title`, `placeholder`, `aria-label`, `alt`) écrits en dur dans le JSX. Ajoutez `// i18n-ignore` en fin de ligne pour exclure un cas voulu. `--json` pour une sortie machine; code de sortie 1 s'il reste des textes.
