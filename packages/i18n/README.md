# @apds/i18n

Traduction des interfaces : catalogues typés (français d'abord, puis anglais), pluriels, variables, typographie québécoise et sélecteur de langue. English: [README.en.md](./README.en.md).

## Ajouter des textes dans une app

1. Créez `src/messages.ts` dans l'app :

```ts
import { createI18n, defineMessages } from '@apds/i18n';

const messages = defineMessages(
  {
    'save.label': 'Enregistrer',
    'files.count': '{n, plural, =0 {Aucun fichier} one {# fichier} other {# fichiers}}',
    'greeting': 'Bonjour {name} !',
  },
  {
    'save.label': 'Save',
    'files.count': '{n, plural, =0 {No files} one {# file} other {# files}}',
    'greeting': 'Hello {name}!',
  },
);

export const { useT, T } = createI18n(messages);
export { messages };
```

2. Enveloppez l'app dans `<I18nProvider>` et placez un `<LanguageSwitcher variant="dropdown" />` dans l'en-tête.
3. Dans un composant : `const t = useT(); t('files.count', { n: 3 })`, ou `<T id="greeting" values={{ name: 'Alex' }} />`.
4. Ajoutez un test de parité : `expect(parityIssues(messages)).toEqual([])` (ou `assertParity(messages)`).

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
