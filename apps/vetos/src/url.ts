/**
 * url.ts: reads and writes the Vetos page state in the address bar, so every view is a link.
 *
 * Where it lives: apps/vetos/src. Used by App.tsx and the toolbar to read the current view and write changes.
 * Problem: the project rule is that every page, tab and filter is in the URL, so a link restores
 * the exact view a colleague was looking at. That needs one parser that always returns safe values.
 * What it does: parseUrl turns the query string into a typed UrlState, falling back to a default
 * for anything missing or invalid. FRAME_WIDTH maps each preview frame (fit, phone, tablet,
 * desktop) to a pixel width. SCALES and SKINS come from the shared tokens package.
 * Gotcha: an unknown value in the URL is replaced by the default, never shown as an error, so an
 * old link keeps working after a change.
 */
import { SCALES, SKINS } from '@apds/tokens';
import { useCallback, useEffect, useState } from 'react';
import type { Lang } from './i18n';

export type View = 'gallery' | 'summary' | 'decisions' | 'changelog';
export type Frame = 'fit' | 'phone' | 'tablet' | 'desktop';

export { SCALES, SKINS };
export const FRAME_WIDTH: Record<Frame, number | null> = {
  fit: null,
  phone: 390,
  tablet: 768,
  desktop: 1200,
};

/** Everything the page shows lives in the URL, so a link restores the view. */
export interface UrlState {
  view: View;
  component: string;
  layer: string;
  undecided: boolean;
  /** Also list components that have a single variant (nothing to compare). Off by default. */
  single: boolean;
  mode: 'light' | 'dark' | 'auto';
  skin: string;
  scale: number;
  lang: Lang;
  frame: Frame;
  focus: string;
}

const pick = <T extends string>(v: string | null, allowed: readonly T[], d: T): T =>
  allowed.includes(v as T) ? (v as T) : d;

export function parseUrl(search: string): UrlState {
  const p = new URLSearchParams(search);
  const scale = Number(p.get('scale'));
  return {
    view: pick(p.get('view'), ['gallery', 'summary', 'decisions', 'changelog'], 'gallery'),
    component: p.get('c') ?? '',
    layer: p.get('layer') ?? '',
    undecided: p.get('undecided') === '1',
    single: p.get('single') === '1',
    mode: pick(p.get('mode'), ['light', 'dark', 'auto'], 'auto'),
    skin: pick(p.get('skin'), SKINS, 'default'),
    scale: (SCALES as readonly number[]).includes(scale) ? scale : 100,
    lang: pick(p.get('lang'), ['fr', 'en'], 'fr'),
    frame: pick(p.get('frame'), ['fit', 'phone', 'tablet', 'desktop'], 'fit'),
    focus: p.get('v') ?? '',
  };
}

const DEFAULTS = parseUrl('');

/** Defaults are left out of the address so links stay short. */
export function buildSearch(s: UrlState): string {
  const p = new URLSearchParams();
  const put = (k: string, v: string, d: string) => v !== d && p.set(k, v);
  put('view', s.view, DEFAULTS.view);
  put('c', s.component, '');
  put('layer', s.layer, '');
  put('undecided', s.undecided ? '1' : '', '');
  put('single', s.single ? '1' : '', '');
  put('mode', s.mode, DEFAULTS.mode);
  put('skin', s.skin, DEFAULTS.skin);
  put('scale', String(s.scale), String(DEFAULTS.scale));
  put('lang', s.lang, DEFAULTS.lang);
  put('frame', s.frame, DEFAULTS.frame);
  put('v', s.focus, '');
  const q = p.toString();
  return q ? `?${q}` : '';
}

export function useUrlState(): [UrlState, (patch: Partial<UrlState>) => void] {
  const [state, setState] = useState(() => parseUrl(location.search));
  useEffect(() => {
    const onPop = () => setState(parseUrl(location.search));
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const update = useCallback((patch: Partial<UrlState>) => {
    setState((cur) => {
      const next = { ...cur, ...patch };
      history.replaceState(null, '', `${location.pathname}${buildSearch(next)}${location.hash}`);
      return next;
    });
  }, []);
  return [state, update];
}
