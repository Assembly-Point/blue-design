/**
 * inert.ts: makes everything outside a custom modal inert while it is open.
 *
 * Why: a native <dialog> opened with showModal() already makes the page behind it inert, but our
 * div-based modals (sheets, palettes, drawers) only set aria-modal="true". Some screen readers
 * ignore that, so their virtual cursor can still wander into the page behind. Setting `inert` on
 * every sibling of the modal and of each of its ancestors, up to <body>, removes the page from
 * both the tab order and the accessibility tree, the same way the native dialog does.
 *
 * Stacking: only elements that were not already inert are changed, and only those are restored,
 * so a modal opened on top of another one gives back exactly what it took.
 * Framework-free (plain DOM), so every package can call it from an effect.
 */

/** Sets `inert` on everything outside `modal`. Returns the function that undoes it. */
export function inertOutside(modal: Element): () => void {
  const changed: Element[] = [];
  let node: Element | null = modal;
  while (node && node !== document.body && node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute('inert')) continue;
      // Scripts, styles and templates are not rendered: nothing to hide.
      if (/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(sibling.tagName)) continue;
      sibling.setAttribute('inert', '');
      changed.push(sibling);
    }
    node = node.parentElement;
  }
  return () => {
    for (const element of changed) element.removeAttribute('inert');
  };
}
