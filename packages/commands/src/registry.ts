import type { LucideIcon } from 'lucide-react';
import { type Lang, type Text, pick } from './i18n';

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

export const labelOf = (c: CommandDef, lang: Lang) => pick(c.label, lang);

/** Shared default registry, so menu, palette, shortcuts and cheat-sheet read one source. */
export const registry = createRegistry();
