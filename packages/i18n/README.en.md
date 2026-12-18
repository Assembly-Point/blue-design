# @blue-design/i18n

UI translation: typed catalogs (French first, then English), plurals, variables, Quebec French typography and a language switcher. Français : [README.md](./README.md).

## The standard (every module, every agent)

1. **Each module owns its strings, next to its code.** A module (a `packages/*` package, an `apps/*` app, or a big feature folder) has one `messages.ts` beside its components. Never a shared catalog, never inline `{ fr: '', en: '' }` pairs, never `lang === 'fr' ? ... : ...`.
2. **Keys are a PascalCase path from the screen to the text**: `Menu.Settings.Title`, `Menu.Settings.Description`, `Menu.Settings.Audio.Volume.Title`, `Menu.Settings.Audio.Sfx.Muted`. The first segment is the module's root (`Menu`, `Audio`, `Commands`, ...). The last segment says what the text is: `Title`, `Description`, `Label` (control or aria-label), `Placeholder`, `Tooltip`, `Action` (button text), `Empty`, `Loading`, `Error`, or a state name (`Muted`). A key is never also the parent of another key.
3. **Declare once, French first**:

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
registerCatalog('audio', messages); // catalogs.test.ts reads this registry
```

4. **Use it**: `const t = useT(); t('Audio.Mixer.Volume.Title')`, `<T id="..." values={{ n: 3 }} />`, or plain `t(locale, key)` outside React. Modules need no provider: without `<I18nProvider>` they follow `<html lang>`.
5. **Register it and list it in `src/catalogs.test.ts`** (name and root in `ROOTS`): that test checks fr/en parity, placeholders, key shape, the root namespace and the no-leaf-and-parent rule. A new catalog must not be in `PENDING_KEY_RENAME`. Wrap the app once in `<I18nProvider>` and put a `<LanguageSwitcher variant="dropdown" />` in the header (variants: `toggle`, `dropdown`, `segmented`).
6. **Rules that keep translators sane**: one full sentence per key, never concatenated pieces; variables and plurals instead of string maths (`{n, plural, ...}`); the key says where and what, never the English text; reuse a text only inside one screen, otherwise two keys; `fr` first, then `en`, same order.
7. Add a parity test: `expect(parityIssues(messages)).toEqual([])` (or `assertParity(messages)`).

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
