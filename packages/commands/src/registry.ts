/**
 * registry.ts: the one list of commands every menu, palette and shortcut reads from
 *
 * Context: in a Blue Design app, "Save", "Undo" or "Open settings" can be reached from a menu, the
 * Ctrl+K palette, a keyboard shortcut and the cheat sheet. Instead of wiring each place by hand,
 * every action is declared once here as a CommandDef (id, label in fr and en, icon, default
 * shortcut, scope, and a run function), and all those surfaces read this registry.
 * What it implements: createRegistry() returns a store with register (returns an undo function),
 * get, list (filtered by context and scope, hiding anything whose `when` says no), run (returns
 * whether it ran), scopes and subscribe. A version counter lets React re-render on changes.
 * The shared `registry` instance is the default the apps use. labelOf() picks the label in the
 * current language.
 * Gotcha: a command that is not available (its `when` returns false) cannot be run, even by id,
 * so a hidden menu item and a blocked shortcut behave the same way.
 */
import type { LucideIcon } from 'lucide-react';
import { type Lang, localized, type Text } from './i18n';

export interface CommandContext {
  /** What was right-clicked or focused, free-form for the host app. */
  target?: unknown;
  [key: string]: unknown;
}

export interface CommandDef {
  id: string;
  label: Text;
  icon: LucideIcon;
  /** Default shortcut, e.g. "mod+shift+z". */
  shortcut?: string;
  /** Where it applies and groups in the palette and cheat-sheet, e.g. "global", "editor". */
  scope: string;
  /** Hidden from menus and palette when it returns false. */
  when?: (ctx: CommandContext) => boolean;
  run: (ctx: CommandContext) => void;
  keywords?: string[];
  danger?: boolean;
}

export interface CommandRegistry {
  register(...defs: CommandDef[]): () => void;
  get(id: string): CommandDef | undefined;
  /** Commands available for ctx (when() passes), optionally within scopes. */
  list(ctx?: CommandContext, scopes?: string[]): CommandDef[];
  /** Runs a command if it exists and is available. Returns whether it ran. */
  run(id: string, ctx?: CommandContext): boolean;
  scopes(): string[];
  subscribe(fn: () => void): () => void;
  /** Bumps on every change, for useSyncExternalStore. */
  version(): number;
}

export function createRegistry(): CommandRegistry {
  const map = new Map<string, CommandDef>();
  const subs = new Set<() => void>();
  let ver = 0;
  const emit = () => {
    ver++;
    for (const f of subs) f();
  };
  return {
    register(...defs) {
      for (const d of defs) map.set(d.id, d);
      emit();
      return () => {
        for (const d of defs) if (map.get(d.id) === d) map.delete(d.id);
        emit();
      };
    },
    get: (id) => map.get(id),
    list(ctx = {}, scopes) {
      return [...map.values()].filter(
        (c) => (!scopes || scopes.includes(c.scope)) && (c.when ? c.when(ctx) : true),
      );
    },
    run(id, ctx = {}) {
      const c = map.get(id);
      if (!c || (c.when && !c.when(ctx))) return false;
      c.run(ctx);
      return true;
    },
    scopes: () => [...new Set([...map.values()].map((c) => c.scope))],
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    version: () => ver,
  };
}

export const labelOf = (c: CommandDef, lang: Lang) => localized(c.label, lang);

/** Shared default registry, so menu, palette, shortcuts and cheat-sheet read one source. */
export const registry = createRegistry();
