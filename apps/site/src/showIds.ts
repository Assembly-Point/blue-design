/**
 * showIds.ts: the "Show ids and paths" switch. When it is on, every interactive element gets a
 * readable id (data-id) and a dashed outline with the id as a label, so a bug report can name the
 * exact control.
 *
 * Where it lives: apps/site/src, started from main.tsx, switched from DeveloperTools.tsx.
 * Id convention: an explicit data-id wins; otherwise tag.slug, where the slug comes from the
 * element id, then aria-label, then visible text. Stamped ids carry data-id-auto so turning the
 * switch off removes only what this module added.
 * Gotcha: the labels use absolute positioning, so on some layouts they sit at the nearest
 * positioned ancestor. It is a developer aid, not a layout guarantee.
 */
import './show-ids.css';
import { getLabs, subscribe } from './labs';

const INTERACTIVE =
  'a[href], button, input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"]';

export interface IdSource {
  tag: string;
  dataId?: string | null;
  id?: string;
  ariaLabel?: string | null;
  text?: string;
}

/** Lowercase ascii slug, at most 40 characters: "Réglages du son" becomes "reglages-du-son". */
export function slug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

/** The id a developer sees for one element. Pure, so it is easy to test. */
export function idFor(source: IdSource): string {
  if (source.dataId) return source.dataId;
  const name = slug(source.id || source.ariaLabel || source.text || '');
  return name ? `${source.tag}.${name}` : source.tag;
}

function stamp(root: ParentNode): void {
  for (const el of root.querySelectorAll<HTMLElement>(INTERACTIVE)) {
    if (el.dataset.id) continue;
    el.dataset.id = idFor({
      tag: el.tagName.toLowerCase(),
      id: el.id,
      ariaLabel: el.getAttribute('aria-label'),
      text: el.textContent ?? '',
    });
    el.dataset.idAuto = '';
    // The label is absolute: anchor it to its own element. position: relative with no offsets
    // does not move anything, so the layout stays the same.
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
      el.dataset.idPos = '';
    }
  }
}

let observer: MutationObserver | null = null;

/** Turns the overlay on or off. Re-stamps new elements as the page changes while it is on. */
export function applyShowIds(on: boolean): void {
  observer?.disconnect();
  observer = null;
  document.documentElement.toggleAttribute('data-show-ids', on);
  if (!on) {
    for (const el of document.querySelectorAll<HTMLElement>('[data-id-auto]')) {
      delete el.dataset.id;
      delete el.dataset.idAuto;
    }
    for (const el of document.querySelectorAll<HTMLElement>('[data-id-pos]')) {
      el.style.position = '';
      delete el.dataset.idPos;
    }
    return;
  }
  stamp(document);
  observer = new MutationObserver(() => stamp(document));
  observer.observe(document.body, { childList: true, subtree: true });
}

/** Follows the stored switch for the whole visit. Call once at app start. */
export function startShowIds(): void {
  let current = false;
  const sync = () => {
    const on = getLabs().showIds;
    if (on === current) return;
    current = on;
    applyShowIds(on);
  };
  subscribe(sync);
  sync();
}
