/**
 * domActions.ts: finds what was right-clicked and runs the browser-backed menu commands
 *
 * Context: AppContextMenu needs the DOM facts that appMenu() does not know: is the target a text
 * field, a link, an image, a marked object, and how to copy, cut or paste in a way browsers allow.
 * What it implements: classify() reads the target and the current text selection into an AppMenuHit (or
 * a data-ctx mark), and actionsFor() returns the AppMenuActions for it. For a field it snapshots
 * the selection when the menu opens, because clicking a menu row moves focus away from the field.
 * Gotcha: copy, cut and undo use document.execCommand because it is the only call that keeps a
 * field's own undo stack; clipboard writes fall back to navigator.clipboard when it is missing.
 */
import type { AppMenuActions, AppMenuHit } from './appMenu';

/** An object that marked itself with data-ctx="kind" (and data-ctx-id, data-ctx-label). */
export interface ContextMark {
  kind: string;
  id: string;
  label: string;
}

export type Target =
  { type: 'mark'; mark: ContextMark } | { type: 'hit'; hit: AppMenuHit; field: HTMLElement | null };

const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

function elementOf(node: Node): Element | null {
  return node instanceof Element ? node : node.parentElement;
}

/** The text input, textarea or editable region that the node sits in, if any. */
export function textField(node: Node): HTMLElement | null {
  const el = elementOf(node);
  if (!el) return null;
  const input = el.closest('input, textarea');
  if (input instanceof HTMLTextAreaElement) return input;
  if (input instanceof HTMLInputElement && !NON_TEXT_INPUTS.has(input.type)) return input;
  const editable = el.closest('[contenteditable]');
  if (editable instanceof HTMLElement && editable.isContentEditable) return editable;
  return null;
}

function fieldSelection(el: HTMLElement): string {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const { selectionStart: s, selectionEnd: e } = el;
    return s !== null && e !== null && e > s ? el.value.slice(s, e) : '';
  }
  return window.getSelection()?.toString() ?? '';
}

function pageSelection(): string {
  const sel = window.getSelection();
  return sel && !sel.isCollapsed ? sel.toString() : '';
}

function imageName(image: HTMLImageElement): string {
  const alt = image.alt.trim();
  if (alt) return alt.replace(/\s+/g, '-').slice(0, 80);
  try {
    const last = new URL(image.currentSrc || image.src, window.location.href).pathname
      .split('/')
      .filter(Boolean)
      .pop();
    if (last) return last;
  } catch {
    // A data URL with no alt still needs a file name.
  }
  return 'image';
}

/**
 * What a right-click on `node` means. A field wins, because typing is what the pointer is on.
 * A marked object wins over a link or image around it. Anything else is a page click.
 */
export function classify(node: Node): Target {
  const field = textField(node);
  if (field) {
    const readOnly =
      field.matches('[readonly], [aria-readonly="true"], :disabled') ||
      (field instanceof HTMLInputElement && field.readOnly);
    return {
      type: 'hit',
      field,
      hit: { kind: 'field', readOnly, hasSelection: fieldSelection(field) !== '' },
    };
  }
  const el = elementOf(node);
  const marked = el?.closest('[data-ctx]');
  if (marked instanceof HTMLElement && marked.dataset.ctx) {
    return {
      type: 'mark',
      mark: {
        kind: marked.dataset.ctx,
        id: marked.dataset.ctxId ?? '',
        label: marked.dataset.ctxLabel ?? '',
      },
    };
  }
  const hasSelection = pageSelection() !== '';
  const image = el?.closest('img');
  if (image instanceof HTMLImageElement && (image.currentSrc || image.src)) {
    const link = image.closest('a[href]');
    return {
      type: 'hit',
      field: null,
      hit: {
        kind: 'image',
        src: image.currentSrc || image.src,
        name: imageName(image),
        linkHref: link instanceof HTMLAnchorElement ? link.href : null,
        hasSelection,
      },
    };
  }
  const link = el?.closest('a[href]');
  if (link instanceof HTMLAnchorElement && link.href)
    return { type: 'hit', field: null, hit: { kind: 'link', href: link.href, hasSelection } };
  return { type: 'hit', field: null, hit: { kind: 'page', hasSelection } };
}

async function writeClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard access can be refused; there is nothing else to do for the person.
  }
}

/** Only web links open from a menu: never javascript: or data: addresses. */
function openLink(href: string, newTab: boolean): void {
  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (newTab) window.open(url.href, '_blank', 'noopener,noreferrer');
  else window.location.assign(url.href);
}

function saveImage(src: string, name: string): void {
  const link = document.createElement('a');
  link.href = src;
  link.download = name || 'image';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** Runs an editing command on the page's current focus; false when the browser lacks it. */
const exec = (command: string, value?: string): boolean =>
  typeof document.execCommand === 'function' && document.execCommand(command, false, value);

/** Commands for a target. A field's selection is captured now and put back before each edit. */
export function actionsFor(field: HTMLElement | null): AppMenuActions {
  const text = field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement;
  const start = text ? field.selectionStart : null;
  const end = text ? field.selectionEnd : null;
  const sel = window.getSelection();
  const range = !text && sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
  const selected = field ? fieldSelection(field) : pageSelection();

  const restore = () => {
    if (!field) return;
    field.focus({ preventScroll: true });
    if (text && start !== null && end !== null) field.setSelectionRange(start, end);
    else if (range) {
      const s = window.getSelection();
      s?.removeAllRanges();
      s?.addRange(range);
    }
  };
  const copy = () => {
    restore();
    if (!selected) return;
    if (!exec('copy')) void writeClipboard(selected);
  };

  return {
    undo: () => {
      restore();
      exec('undo');
    },
    redo: () => {
      restore();
      exec('redo');
    },
    cut: () => {
      restore();
      if (!exec('cut')) {
        void writeClipboard(selected);
        exec('delete');
      }
    },
    copy,
    paste: () => {
      void navigator.clipboard
        .readText()
        .then((value) => {
          restore();
          exec('insertText', value);
        })
        .catch(() => {
          // Reading the clipboard needs permission; refusing leaves the field untouched.
        });
    },
    selectAll: () => {
      if (field) {
        restore();
        if (text) field.select();
        else exec('selectAll');
      } else {
        const range = document.createRange();
        range.selectNodeContents(document.body);
        const s = window.getSelection();
        s?.removeAllRanges();
        s?.addRange(range);
      }
    },
    openLink,
    copyText: (value) => void writeClipboard(value),
    openImage: (src) => void window.open(src, '_blank', 'noopener,noreferrer'),
    saveImage,
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    reload: () => window.location.reload(),
    print: () => window.print(),
  };
}
