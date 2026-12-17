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
  popup.document.write(exportHtml(p));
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
