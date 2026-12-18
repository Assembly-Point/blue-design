/**
 * globalMenu.ts: what a right-click offers, depending on what is under the pointer.
 *
 * Context: Blue List and the photo-metadata app share one rule: the right-click menu is made from the
 * thing you clicked (a link, an image, a text field, selected text) followed by the page actions that
 * every place offers. GlobalContextMenu.tsx listens for the right-click on the whole document; this
 * file decides what the menu holds and does the clipboard work.
 * What it implements: describeTarget reads the element under the pointer into a ContextTarget.
 * targetItems and pageItems turn it into MenuItems (with shortcut hints), and composeMenu joins the
 * sections with separators. The text actions work on the field's own selection range, which is read
 * when the menu opens, because opening the menu moves focus away from the field.
 * Gotcha: password fields never offer Cut or Copy. A menu row that cannot work stays visible and disabled.
 */
import {
  ArrowLeft,
  ArrowRight,
  ClipboardPaste,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Link as LinkIcon,
  RotateCw,
  Scissors,
  TextSelect,
} from 'lucide-react';
import { type Lang, msg } from './i18n';
import type { MenuItem } from './logic';

/** The input types that take typed text; the others (checkbox, range, file...) have no text menu. */
const TEXT_TYPES = new Set(['', 'text', 'search', 'url', 'email', 'tel', 'password', 'number']);

type Field = HTMLInputElement | HTMLTextAreaElement;

export interface ContextTarget {
  /** A text field or an editable region under the pointer. */
  field: Field | HTMLElement | null;
  link: HTMLAnchorElement | null;
  image: HTMLImageElement | null;
  /** The selected text, read at the moment of the click. */
  selection: string;
  /** The field's selection range, kept because the field loses focus when the menu opens. */
  range: { start: number; end: number } | null;
  readOnly: boolean;
  secret: boolean;
}

const isTextField = (el: Element | null): el is Field =>
  !!el &&
  ((el instanceof HTMLInputElement && TEXT_TYPES.has(el.type)) ||
    el instanceof HTMLTextAreaElement);

/** Reads the element under the pointer. `selection` is window.getSelection().toString(). */
export function describeTarget(el: Element | null, selection = ''): ContextTarget {
  const input = el?.closest('input, textarea') ?? null;
  const editable = el?.closest(
    '[contenteditable=""], [contenteditable="true"]',
  ) as HTMLElement | null;
  const field = isTextField(input) ? input : (editable ?? null);
  const text = isTextField(field)
    ? field.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0)
    : selection;
  return {
    field,
    link: (el?.closest('a[href]') as HTMLAnchorElement | null) ?? null,
    image: (el?.closest('img[src]') as HTMLImageElement | null) ?? null,
    selection: text,
    range: isTextField(field)
      ? { start: field.selectionStart ?? 0, end: field.selectionEnd ?? 0 }
      : null,
    readOnly: !!field && (isTextField(field) ? field.readOnly || field.disabled : false),
    secret: isTextField(field) && field.type === 'password',
  };
}

/** Writes text to the clipboard, with the old execCommand route for pages without the async API. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

/** Replaces the saved range of a field and tells frameworks that the value changed. */
function replaceRange(field: Field, range: { start: number; end: number }, text: string) {
  field.focus();
  field.setRangeText(text, range.start, range.end, 'end');
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

async function paste(t: ContextTarget) {
  const { field, range } = t;
  if (!field) return;
  let text = '';
  try {
    text = await navigator.clipboard.readText();
  } catch {
    return; // the browser refused: it only allows it after a permission the person can still give
  }
  if (range && isTextField(field)) replaceRange(field, range, text);
  else {
    field.focus();
    document.execCommand('insertText', false, text);
  }
}

function cut(t: ContextTarget) {
  const { field, range } = t;
  if (!field || !t.selection) return;
  void copyToClipboard(t.selection);
  if (range && isTextField(field)) replaceRange(field, range, '');
  else {
    field.focus();
    document.execCommand('delete');
  }
}

function selectAll(t: ContextTarget) {
  const { field } = t;
  if (field && isTextField(field)) {
    field.focus();
    field.select();
  } else if (field) {
    field.focus();
    document.execCommand('selectAll');
  } else {
    window.getSelection()?.selectAllChildren(document.body);
  }
}

/** The rows that belong to the thing under the pointer, in the order a person looks for them. */
export function targetItems(t: ContextTarget, lang: Lang): MenuItem[] {
  const out: MenuItem[] = [];
  const m = (k: Parameters<typeof msg>[0]) => msg(k, lang);
  if (t.link) {
    const a = t.link;
    out.push(
      {
        id: 'link-open',
        label: m('Commands.Global.Open.Action'),
        icon: ExternalLink,
        run: () => a.click(),
      },
      {
        id: 'link-tab',
        label: m('Commands.Global.OpenNewTab.Action'),
        icon: ExternalLink,
        run: () => void window.open(a.href, '_blank', 'noopener'),
      },
      {
        id: 'link-copy',
        label: m('Commands.Global.CopyLink.Action'),
        icon: LinkIcon,
        run: () => void copyToClipboard(a.href),
      },
    );
  }
  if (t.image) {
    const src = t.image.currentSrc || t.image.src;
    out.push(
      {
        id: 'img-open',
        label: m('Commands.Global.OpenImage.Action'),
        icon: ImageIcon,
        run: () => void window.open(src, '_blank', 'noopener'),
      },
      {
        id: 'img-copy',
        label: m('Commands.Global.CopyImageAddress.Action'),
        icon: LinkIcon,
        run: () => void copyToClipboard(src),
      },
    );
  }
  if (t.field) {
    out.push(
      {
        id: 'cut',
        label: m('Commands.Global.Cut.Action'),
        icon: Scissors,
        shortcut: 'mod+x',
        disabled: t.readOnly || t.secret || !t.selection,
        run: () => cut(t),
      },
      {
        id: 'copy',
        label: m('Commands.Global.Copy.Action'),
        icon: Copy,
        shortcut: 'mod+c',
        disabled: t.secret || !t.selection,
        run: () => void copyToClipboard(t.selection),
      },
      {
        id: 'paste',
        label: m('Commands.Global.Paste.Action'),
        icon: ClipboardPaste,
        shortcut: 'mod+v',
        disabled: t.readOnly,
        run: () => void paste(t),
      },
      {
        id: 'select-all',
        label: m('Commands.Global.SelectAll.Action'),
        icon: TextSelect,
        shortcut: 'mod+a',
        run: () => selectAll(t),
      },
    );
  } else if (t.selection) {
    out.push(
      {
        id: 'copy',
        label: m('Commands.Global.Copy.Action'),
        icon: Copy,
        shortcut: 'mod+c',
        run: () => void copyToClipboard(t.selection),
      },
      {
        id: 'select-all',
        label: m('Commands.Global.SelectAll.Action'),
        icon: TextSelect,
        shortcut: 'mod+a',
        run: () => selectAll(t),
      },
    );
  }
  return out;
}

/** The rows every place offers: move through history, reload, and copy the address. */
export function pageItems(lang: Lang): MenuItem[] {
  const m = (k: Parameters<typeof msg>[0]) => msg(k, lang);
  return [
    {
      id: 'back',
      label: m('Commands.Global.Back.Action'),
      icon: ArrowLeft,
      shortcut: 'alt+left',
      disabled: window.history.length <= 1,
      run: () => window.history.back(),
    },
    {
      id: 'forward',
      label: m('Commands.Global.Forward.Action'),
      icon: ArrowRight,
      shortcut: 'alt+right',
      run: () => window.history.forward(),
    },
    {
      id: 'reload',
      label: m('Commands.Global.Reload.Action'),
      icon: RotateCw,
      shortcut: 'mod+r',
      run: () => window.location.reload(),
    },
    {
      id: 'page-link',
      label: m('Commands.Global.CopyPageLink.Action'),
      icon: LinkIcon,
      run: () => void copyToClipboard(window.location.href),
    },
  ];
}

/** Joins sections in order, with a separator before each section after the first that has rows. */
export function composeMenu(sections: MenuItem[][]): MenuItem[] {
  const out: MenuItem[] = [];
  for (const rows of sections) {
    rows.forEach((item, i) => {
      out.push(i === 0 && out.length ? { ...item, separatorBefore: true } : item);
    });
  }
  return out;
}
