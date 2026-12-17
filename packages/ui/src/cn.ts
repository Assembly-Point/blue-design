/**
 * cn.ts: the tiny class-name joiner used by every component in packages/ui.
 *
 * Where it lives: packages/ui, the first file almost every other component imports. It is
 * the local stand-in for clsx, so the UI kit has no extra dependency for this.
 *
 * What it gives you: cn('base', isOn && 'is-on', undefined) returns 'base is-on'. Falsy
 * parts (false, null, undefined, empty strings) are dropped and the rest are joined with
 * a space.
 *
 * Worth knowing: it does not resolve conflicting Tailwind classes (for example two bg-*
 * utilities). Pass only the classes you mean, and let the caller's className come last.
 */
export const cn = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(' ');
