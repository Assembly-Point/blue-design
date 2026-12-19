/**
 * inert.ts: makes everything outside a custom modal inert while it is open.
 *
 * Why: a native <dialog> opened with showModal() already makes the page behind it inert, but our
 * div-based modals (sheets, palettes, drawers) only set aria-modal="true". Some screen readers
 * ignore that, so their virtual cursor can still wander into the page behind. Setting `inert` on
 * every sibling of the modal and of each of its ancestors, up to <body>, removes the page from
 * both the tab order and the accessibility tree, the same way the native dialog does.
 *
 * Stacking: each element counts the modals that hold it, so it comes back only when the last one closes,
 * in whatever order they close. Elements the app made inert itself are never touched.
 * Framework-free (plain DOM), so every package can call it from an effect.
 */

/** How many open modals hold each element inert. */
const holds = new WeakMap<Element, number>();

/** Sets `inert` on everything outside `modal`. Returns the function that undoes it. */
export function inertOutside(modal: Element): () => void {
  const held: Element[] = [];
  let node: Element | null = modal;
  while (node && node !== document.body && node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node) continue;
      const count = holds.get(sibling) ?? 0;
      if (count === 0 && sibling.hasAttribute('inert')) continue;
      // Scripts, styles and templates are not rendered: nothing to hide.
      if (/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(sibling.tagName)) continue;
      sibling.setAttribute('inert', '');
      holds.set(sibling, count + 1);
      held.push(sibling);
    }
    node = node.parentElement;
  }
  return () => {
    // splice empties the list, so calling the restore twice gives nothing back twice.
    for (const element of held.splice(0)) {
      const count = (holds.get(element) ?? 1) - 1;
      if (count > 0) {
        holds.set(element, count);
        continue;
      }
      holds.delete(element);
      element.removeAttribute('inert');
    }
  };
}
