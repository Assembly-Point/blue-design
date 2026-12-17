/**
 * messages.ts: the translation catalogs (fr and en) and the rules that keep them in step
 *
 * Context: every app keeps its visible text in catalogs, never hardcoded in components, so a
 * translator or a reviewer can read and fix the strings in one place. French is the source of
 * truth: the English catalog must have exactly the same keys, or the project does not build.
 * What it implements: defineMessages(fr, en) declares a catalog, with en typed against fr's keys.
 * translate(messages, locale, key, values) returns the text in that language, falling back to French,
 * then to the key itself. parityIssues() lists every difference (missing key, empty text, or
 * placeholders that do not match between languages), and assertParity() throws with that list,
 * so an app's test can say expect(...).toEqual([]) or fail loudly.
 * Gotcha: the key itself is shown when a string is missing, so a typo is visible on screen
 * instead of silently blank.
 */
import { format, placeholders, type Values } from './format';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './locale';

export type Catalog<K extends string = string> = Record<K, string>;
export interface Messages<K extends string = string> {
  fr: Catalog<K>;
  en: Catalog<K>;
}

/**
 * Declare an app's strings. French is the source: the English catalog must have
 * exactly the same keys, or the build fails (missing and extra keys are type errors).
 */
export function defineMessages<const F extends Record<string, string>>(
  fr: F,
  en: Record<keyof F, string>,
): Messages<Extract<keyof F, string>> {
  return { fr, en } as Messages<Extract<keyof F, string>>;
}

type MissingHandler = (info: { key: string; locale: Locale; fallback: 'other' | 'key' }) => void;
let onMissing: MissingHandler | undefined;
const reported = new Set<string>();

/** Hook called once per missing key and language (the shell logs it to the debug log). */
export function setMissingKeyHandler(handler: MissingHandler | undefined): void {
  onMissing = handler;
  reported.clear();
}

function reportMissing(key: string, locale: Locale, fallback: 'other' | 'key'): void {
  const id = `${locale}:${key}`;
  if (reported.has(id)) return;
  reported.add(id);
  onMissing?.({ key, locale, fallback });
}

/** Translate one key, falling back to the other language, then to the key itself; logs once. */
export function translate<K extends string>(
  messages: Messages<K>,
  locale: Locale,
  key: K,
  values?: Values,
): string {
  let raw: string | undefined = messages[locale][key];
  if (raw === undefined) {
    const other = LOCALES.find((l) => l !== locale) ?? DEFAULT_LOCALE;
    raw = messages[other][key];
    reportMissing(key, locale, raw === undefined ? 'key' : 'other');
  }
  return raw === undefined ? key : format(raw, values, locale);
}

const registry = new Map<string, Messages>();

/** Register a package catalog under its name so the parity test and checks can find it. */
export function registerCatalog<K extends string>(
  name: string,
  messages: Messages<K>,
): Messages<K> {
  registry.set(name, messages as Messages);
  return messages;
}

export const registeredCatalogs = (): ReadonlyMap<string, Messages> => registry;

export interface ParityIssue {
  key: string;
  problem: 'missing-en' | 'missing-fr' | 'empty' | 'placeholders';
  detail?: string;
}

/** Everything that differs between languages. Use in an app's test: expect(...).toEqual([]). */
export function parityIssues(messages: Messages): ParityIssue[] {
  const issues: ParityIssue[] = [];
  const keys = new Set([...Object.keys(messages.fr), ...Object.keys(messages.en)]);
  for (const key of [...keys].sort()) {
    const [fr, en] = LOCALES.map((l) => messages[l][key]);
    if (fr === undefined) issues.push({ key, problem: 'missing-fr' });
    else if (en === undefined) issues.push({ key, problem: 'missing-en' });
    else if (!fr.trim() || !en.trim()) issues.push({ key, problem: 'empty' });
    else {
      const a = placeholders(fr).join(',');
      const b = placeholders(en).join(',');
      if (a !== b) issues.push({ key, problem: 'placeholders', detail: `fr {${a}} vs en {${b}}` });
    }
  }
  return issues;
}

/** Throws a readable error listing every parity problem. */
export function assertParity(messages: Messages): void {
  const issues = parityIssues(messages);
  if (issues.length) {
    throw new Error(
      `i18n parity failed:\n${issues.map((i) => `  ${i.key}: ${i.problem} ${i.detail ?? ''}`).join('\n')}`,
    );
  }
}
