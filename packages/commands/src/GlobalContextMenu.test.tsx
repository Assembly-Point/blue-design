import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobalContextMenu } from './GlobalContextMenu';
import { composeMenu, describeTarget, pageItems, targetItems } from './globalMenu';
import type { MenuItem } from './logic';

function clipboard(initial = '') {
  const store = { text: initial };
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: vi.fn(async (t: string) => {
        store.text = t;
      }),
      readText: vi.fn(async () => store.text),
    },
  });
  return store;
}

const mine: HTMLElement[] = [];
const field = (value: string, start: number, end: number, type = 'text') => {
  const input = document.createElement('input');
  input.type = type;
  input.value = value;
  document.body.append(input);
  mine.push(input);
  if (type !== 'checkbox') input.setSelectionRange(start, end);
  return input;
};

afterEach(() => {
  cleanup();
  for (const el of mine.splice(0)) el.remove();
  document.body.innerHTML = '';
});

describe('describeTarget', () => {
  it('reads the selection of a text field, and what the click landed on', () => {
    const input = field('hello world', 0, 5);
    const t = describeTarget(input, 'ignored');
    expect(t.field).toBe(input);
    expect(t.selection).toBe('hello');
    expect(t.range).toEqual({ start: 0, end: 5 });
  });

  it('finds the link and the image around the pointer', () => {
    document.body.innerHTML = '<a href="/x"><img src="/p.png" alt=""><b id="in">t</b></a>';
    const t = describeTarget(document.querySelector('img'));
    expect(t.link?.getAttribute('href')).toBe('/x');
    expect(t.image?.getAttribute('src')).toBe('/p.png');
    expect(describeTarget(document.getElementById('in')).image).toBeNull();
  });

  it('marks password and read-only fields, and ignores checkboxes', () => {
    expect(describeTarget(field('s3cret', 0, 6, 'password')).secret).toBe(true);
    const ro = field('x', 0, 1);
    ro.readOnly = true;
    expect(describeTarget(ro).readOnly).toBe(true);
    const box = field('', 0, 0, 'checkbox');
    expect(describeTarget(box).field).toBeNull();
  });
});

describe('menu rows', () => {
  const ids = (t: ReturnType<typeof describeTarget>) => targetItems(t, 'en').map((i) => i.id);
  const row = (t: ReturnType<typeof describeTarget>, id: string) =>
    targetItems(t, 'en').find((i) => i.id === id);

  it('a field offers the text actions; a link and an image offer theirs', () => {
    expect(ids(describeTarget(field('abc', 0, 1)))).toEqual(['cut', 'copy', 'paste', 'select-all']);
    document.body.innerHTML = '<a href="/x"><img src="/p.png"></a>';
    expect(ids(describeTarget(document.querySelector('img')))).toEqual([
      'link-open',
      'link-tab',
      'link-copy',
      'img-open',
      'img-copy',
    ]);
  });

  it('plain text offers Copy only when something is selected', () => {
    document.body.innerHTML = '<p id="p">text</p>';
    const p = document.getElementById('p');
    expect(ids(describeTarget(p, ''))).toEqual([]);
    expect(ids(describeTarget(p, 'text'))).toEqual(['copy', 'select-all']);
  });

  it('Cut and Copy stay disabled without a selection, on a password, and Cut on a read-only field', () => {
    expect(row(describeTarget(field('abc', 1, 1)), 'copy')?.disabled).toBe(true);
    expect(row(describeTarget(field('abc', 0, 3, 'password')), 'copy')?.disabled).toBe(true);
    const ro = field('abc', 0, 3);
    ro.readOnly = true;
    const t = describeTarget(ro);
    expect(row(t, 'cut')?.disabled).toBe(true);
    expect(row(t, 'paste')?.disabled).toBe(true);
    expect(row(t, 'copy')?.disabled).toBe(false);
  });

  it('Cut removes the selection and puts it on the clipboard, and tells the field it changed', () => {
    const store = clipboard();
    const input = field('hello world', 0, 6);
    const onInput = vi.fn();
    input.addEventListener('input', onInput);
    row(describeTarget(input), 'cut')?.run?.();
    expect(input.value).toBe('world');
    expect(store.text).toBe('hello ');
    expect(onInput).toHaveBeenCalledTimes(1);
  });

  it('Paste puts the clipboard text where the selection was', async () => {
    clipboard('XY');
    const input = field('abcd', 1, 3);
    row(describeTarget(input), 'paste')?.run?.();
    await waitFor(() => expect(input.value).toBe('aXYd'));
  });

  it('Select all selects the whole field', () => {
    const input = field('abcd', 1, 1);
    row(describeTarget(input), 'select-all')?.run?.();
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 4]);
  });

  it('page rows come in the user language and composeMenu separates the sections', () => {
    expect(pageItems('fr').map((i) => i.label)).toContain('Actualiser');
    const out = composeMenu([[], pageItems('en').slice(0, 2), pageItems('en').slice(2)]);
    expect(out.filter((i) => i.separatorBefore).map((i) => i.id)).toEqual(['reload']);
    expect(out[0]?.separatorBefore).toBeUndefined();
  });
});

describe('GlobalContextMenu', () => {
  const setup = (extra: () => MenuItem[] = vi.fn(() => [])) => {
    const view = render(
      <div>
        <button type="button">target</button>
        <GlobalContextMenu lang="en" extra={extra} />
      </div>,
    );
    return { ...view, button: screen.getByText('target') };
  };

  it('opens the menu on a right-click, with the page rows, and closes on Escape', async () => {
    const { button } = setup();
    fireEvent.contextMenu(button, { button: 2, clientX: 30, clientY: 40 });
    expect(await screen.findByRole('menu')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Reload/ })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: /Reload/ }), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('adds the rows the app supplies, after the page rows', async () => {
    const extra = vi.fn(() => [
      { id: 'mine', label: 'Mine', icon: (() => null) as never, run: () => {} },
    ]);
    const { button } = setup(extra);
    fireEvent.contextMenu(button, { button: 2 });
    const rows = (await screen.findAllByRole('menuitem')).map((r) => r.textContent ?? '');
    expect(rows[rows.length - 1]).toContain('Mine');
    expect(extra).toHaveBeenCalled();
  });

  it('stays out when another menu already handled the click, and on Shift + right-click', () => {
    const { button } = setup();
    button.addEventListener('contextmenu', (e) => e.preventDefault());
    fireEvent.contextMenu(button, { button: 2 });
    expect(screen.queryByRole('menu')).toBeNull();
    const plain = document.createElement('p');
    document.body.append(plain);
    const shift = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      button: 2,
      shiftKey: true,
    });
    plain.dispatchEvent(shift);
    expect(shift.defaultPrevented).toBe(false);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('keeps the browser menu on elements marked data-native-menu', () => {
    setup();
    const el = document.createElement('div');
    el.setAttribute('data-native-menu', '');
    document.body.append(el);
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    el.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('draws the menu inside an open dialog, which sits above everything else', async () => {
    render(
      <>
        <dialog open data-testid="dlg">
          <button type="button">inside</button>
        </dialog>
        <GlobalContextMenu lang="en" />
      </>,
    );
    fireEvent.contextMenu(screen.getByText('inside'), { button: 2 });
    const menu = await screen.findByRole('menu');
    expect(screen.getByTestId('dlg').contains(menu)).toBe(true);
  });

  it('a right-click on the menu itself opens nothing new and shows no browser menu', async () => {
    const { button } = setup();
    fireEvent.contextMenu(button, { button: 2 });
    const item = await screen.findByRole('menuitem', { name: /Reload/ });
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    item.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(screen.getAllByRole('menu')).toHaveLength(1);
  });
});
