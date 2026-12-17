# @apds/i18n

UI translation: typed catalogs (French first, then English), plurals, variables, Quebec French typography and a language switcher. Français : [README.md](./README.md).

## Adding strings to an app

1. Create `src/messages.ts` in the app:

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

2. Wrap the app in `<I18nProvider>` and put a `<LanguageSwitcher variant="dropdown" />` in the header (variants: `toggle`, `dropdown`, `segmented`).
3. In a component: `const t = useT(); t('files.count', { n: 3 })`, or `<T id="greeting" values={{ name: 'Alex' }} />`.
4. Add a parity test: `expect(parityIssues(messages)).toEqual([])` (or `assertParity(messages)`).

A key missing or extra in either language is a compile error, and so is an unknown key in `t('...')`. The parity test also catches empty texts and variables that differ between languages.

## Text syntax

- Variable: `{name}`
- Plural: `{n, plural, =0 {none} one {# thing} other {# things}}` (French treats 0 and 1 as singular; `#` is the formatted number)
- Choice: `{gender, select, f {she} other {they}}`

## Quebec French typography (automatic for French)

Non-breaking space before `:`, no space before `?` `!` `;`, non-breaking spaces inside guillemets, typographic apostrophe. Write text normally; the fix applies to the template, never to inserted values.

## Locale detection

Order: `?lang=` in the URL, stored choice (`localStorage`, key `ap-lang`), browser languages, then French. A change updates the URL, the storage and `<html lang>`.

## For a translator (no coding)

Open the app's `messages.ts`. Each line looks like `'key': 'text'`; the first block is French, the second English, in the same order. Edit only the text between the quotes. Leave anything in braces (`{name}`, `{n, plural, ...}`) as is: only the words inside the inner braces are translated. If you forget a line, the tests report it.

## Finding forgotten strings

```powershell
cd "C:\Users\demersa\Documents\GitHub\apds"; node packages/i18n/scripts/find-hardcoded.mjs apps/web/src
```

Lists hardcoded text and attributes (`title`, `placeholder`, `aria-label`, `alt`) in JSX. Add `// i18n-ignore` at the end of a line to exclude an intended case. `--json` for machine output; exit code 1 when strings remain.
