/**
 * preview.ts: a live preview window that follows the page as you edit it.
 *
 * Where it lives: apps/builder/src. Opened by the Toolbar and by the Ctrl+Shift+P shortcut in App.tsx.
 * Problem: the canvas is an editor view, not the final page. A designer wants to see the real
 * result, at full size, while still editing in the builder.
 * What it does: opens a named popup (apds-builder-preview) and paints the page into it with
 * exportHtml. It subscribes to the store, so every edit repaints the popup. Opening it again
 * refocuses the same window rather than creating a second one.
 * Gotcha: browsers block popups that are not opened by a user click, so openPreview returns false
 * when the window could not be opened, and the caller should say so.
 */
import { exportHtml } from './export';
import type { Project } from './model';
import { useBuilder } from './store';

let popup: Window | null = null;
let unsub: (() => void) | null = null;

function paint(p: Project) {
  if (!popup || popup.closed) {
    unsub?.();
    unsub = null;
    return;
  }
  const scroll = popup.scrollY;
  popup.document.open();
  popup.document.write(exportHtml(p, { inlineStyles: true }));
  popup.document.close();
  popup.scrollTo(0, scroll);
}

/** Opens (or refocuses) the live preview popup and keeps it in step with the project. */
export function openPreview(): boolean {
  if (!popup || popup.closed) {
    popup = window.open('', 'apds-builder-preview', 'width=1100,height=800');
    if (!popup) return false;
  }
  popup.focus();
  paint(useBuilder.getState().project);
  unsub?.();
  unsub = useBuilder.subscribe((s, prev) => {
    if (s.project !== prev.project) paint(s.project);
  });
  return true;
}
