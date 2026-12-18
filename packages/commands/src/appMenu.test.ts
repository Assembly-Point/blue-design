import { describe, expect, it, vi } from 'vitest';
import { type AppMenuActions, appMenu } from './appMenu';

const actions = (): AppMenuActions => ({
  undo: vi.fn(),
  redo: vi.fn(),
  cut: vi.fn(),
  copy: vi.fn(),
  paste: vi.fn(),
  selectAll: vi.fn(),
  openLink: vi.fn(),
  copyText: vi.fn(),
  openImage: vi.fn(),
  saveImage: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  reload: vi.fn(),
  print: vi.fn(),
});

const ids = (items: { id: string }[]) => items.map((i) => i.id);
const headings = (items: { heading?: string }[]) =>
  items.filter((i) => i.heading).map((i) => i.heading);

describe('appMenu', () => {
  it('gives a text field the Edit commands, and disables the ones that cannot apply', () => {
    const items = appMenu({ kind: 'field', readOnly: false, hasSelection: false }, actions(), 'en');
    expect(ids(items)).toEqual(['undo', 'redo', 'cut', 'copy', 'paste', 'select-all']);
    expect(headings(items)).toEqual(['Edit']);
    // Nothing is selected, so Cut and Copy cannot do anything yet.
    expect(items.filter((i) => i.disabled).map((i) => i.id)).toEqual(['cut', 'copy']);
  });

  it('keeps every editing row but Copy and Select all disabled in a read-only field', () => {
    const items = appMenu({ kind: 'field', readOnly: true, hasSelection: true }, actions(), 'en');
    expect(items.filter((i) => !i.disabled).map((i) => i.id)).toEqual(['copy', 'select-all']);
  });

  it('puts a link section above the page section and copies the link address', () => {
    const a = actions();
    const items = appMenu({ kind: 'link', href: 'https://x.test/a', hasSelection: false }, a, 'en');
    expect(headings(items)).toEqual(['Link', 'Page']);
    expect(items.find((i) => i.heading === 'Page')?.separatorBefore).toBe(true);
    items.find((i) => i.id === 'copy-link')?.run?.();
    expect(a.copyText).toHaveBeenCalledWith('https://x.test/a');
    items.find((i) => i.id === 'open-link-tab')?.run?.();
    expect(a.openLink).toHaveBeenCalledWith('https://x.test/a', true);
  });

  it('offers the link of a linked image as its own section', () => {
    const items = appMenu(
      { kind: 'image', src: 'a.png', name: 'a', linkHref: 'https://x.test/', hasSelection: false },
      actions(),
      'en',
    );
    expect(headings(items)).toEqual(['Image', 'Link', 'Page']);
    const plain = appMenu(
      { kind: 'image', src: 'a.png', name: 'a', linkHref: null, hasSelection: false },
      actions(),
      'en',
    );
    expect(headings(plain)).toEqual(['Image', 'Page']);
  });

  it('shows Copy on a plain page only when text is selected, and speaks French', () => {
    const none = appMenu({ kind: 'page', hasSelection: false }, actions(), 'fr');
    expect(none.find((i) => i.id === 'copy')?.disabled).toBe(true);
    expect(none[0]?.heading).toBe('Page');
    const some = appMenu({ kind: 'page', hasSelection: true }, actions(), 'fr');
    expect(some.find((i) => i.id === 'copy')?.disabled).toBe(false);
    expect(some.find((i) => i.id === 'reload')?.label).toBe('Actualiser');
  });
});
