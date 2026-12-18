/**
 * xray.tsx: the "design lens", the meta feature that shows which design-system component is working where.
 *
 * Where it lives: apps/site/src/farm. Pages wrap each design-system component they use in <Ds name="DataTable">.
 * Problem: the site must display every component of the design system AND show it in action. A gallery alone
 * is not action; an app alone does not name its parts.
 * What it does: <Ds> is a plain frame. When the lens is on (html[data-xray]), every frame gets a dashed outline
 * and a chip with the component name that links to its documentation. useXray() reads and flips the lens,
 * and it is remembered. Colours come from the --ap-* tokens, so it follows skin and light/dark.
 * Gotcha: the frame adds no padding or size. Wrap one component per frame, and use the exact name from the
 * Components page so the link finds it.
 */
import { registerKey } from '@blue-design/core/storage';
import { type ReactNode, useSyncExternalStore } from 'react';

/** Registered so "export all" and "delete all" find it; subscribe also fires for other tabs. */
const lens = registerKey<boolean>({
  key: 'apds:site:xray',
  version: 1,
  label: 'Design lens',
  fallback: false,
  format: 'json',
});

const apply = (on: boolean) => document.documentElement.toggleAttribute('data-xray', on);

/** Flips the lens and remembers it; every subscriber hears about it. */
export function setXray(on: boolean): void {
  lens.set(on);
  apply(on);
}

/** Call once at start so a saved lens is on before the first paint of a page. */
export function restoreXray(): void {
  apply(lens.get());
}

const subscribe = (cb: () => void) => lens.subscribe(cb);

/** The lens state and a way to flip it. */
export function useXray(): [boolean, (on?: boolean) => void] {
  const on = useSyncExternalStore(subscribe, lens.get, () => false);
  return [on, (next) => setXray(next ?? !lens.get())];
}

/** The documentation page of a component: the Components page, anchored on its name. */
export const componentDocHref = (name: string): string =>
  `/design/components#${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

interface DsProps {
  /** Exact component name as listed on the Components page, for example "DataTable" or "Kanban". */
  name: string;
  children: ReactNode;
  className?: string;
}

/** A frame around one design-system component. Invisible until the lens is on. */
export function Ds({ name, children, className }: DsProps) {
  return (
    <div data-ds={name} className={`ds-frame ${className ?? ''}`}>
      <a className="ds-chip" href={componentDocHref(name)}>
        {name}
      </a>
      {children}
    </div>
  );
}
