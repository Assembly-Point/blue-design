import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { actionsFor, classify, textField } from './domActions';

const body = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};

const el = (selector: string) => {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLElement)) throw new Error(`missing ${selector}`);
  return found;
};

let writeText: ReturnType<typeof vi.fn>;

beforeEach(() => {
  writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText, readText: vi.fn().mockResolvedValue('') },
  });
  // jsdom has no execCommand, so the clipboard fallback is what runs.
  Object.defineProperty(document, 'execCommand', { configurable: true, value: undefined });
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('textField', () => {
  it('finds the text input or textarea that a node sits in', () => {
    body('<input id="a"><textarea id="b"></textarea><p id="c">x</p>');
    expect(textField(el('#a'))).toBe(el('#a'));
    expect(textField(el('#b'))).toBe(el('#b'));
    expect(textField(el('#c'))).toBeNull();
  });

  it('ignores buttons and checkboxes, which are not text fields', () => {
    body('<input id="box" type="checkbox"><button id="btn">Go</button>');
    expect(textField(el('#box'))).toBeNull();
    expect(textField(el('#btn'))).toBeNull();
  });
});

describe('classify', () => {
  it('reports a field with its selection and read-only state', () => {
    body('<input id="f" value="hello world"><input id="ro" readonly value="x">');
    const field = el('#f') as HTMLInputElement;
    field.setSelectionRange(0, 5);
    expect(classify(field)).toEqual({
      type: 'hit',
      field,
      hit: { kind: 'field', readOnly: false, hasSelection: true },
    });
    const ro = el('#ro');
    expect(classify(ro)).toMatchObject({
      hit: { kind: 'field', readOnly: true, hasSelection: false },
    });
  });

  it('prefers a marked object over a link or image around it', () => {
    body(
      '<a href="https://example.com/a"><span id="m" data-ctx="task" data-ctx-id="t1" data-ctx-label="Ship">Ship</span></a>',
    );
    expect(classify(el('#m'))).toEqual({
      type: 'mark',
      mark: { kind: 'task', id: 't1', label: 'Ship' },
    });
  });

  it('describes a link by its absolute href', () => {
    body('<a id="l" href="/docs/page">Docs</a>');
    const result = classify(el('#l'));
    expect(result).toMatchObject({ type: 'hit', hit: { kind: 'link' } });
    if (result.type !== 'hit' || result.hit.kind !== 'link') throw new Error('not a link');
    expect(result.hit.href).toBe(`${window.location.origin}/docs/page`);
  });

  it('names an image from its alt text, slugged', () => {
    body('<img id="i" alt="  Blue  berry farm  " src="data:image/png;base64,AAAA">');
    expect(classify(el('#i'))).toMatchObject({ hit: { kind: 'image', name: 'Blue-berry-farm' } });
  });

  it('names an image without alt text from its file name', () => {
    body(
      '<a id="wrap" href="https://example.com/big"><img id="i" src="https://example.com/pics/barn.jpg"></a>',
    );
    expect(classify(el('#i'))).toMatchObject({
      hit: { kind: 'image', name: 'barn.jpg', linkHref: 'https://example.com/big' },
    });
  });

  it('falls back to "image" when there is no usable name', () => {
    body('<img id="i" src="https://example.com/">');
    expect(classify(el('#i'))).toMatchObject({ hit: { kind: 'image', name: 'image' } });
  });

  it('reports a plain page click and whether the page has a selection', () => {
    body('<p id="p">Some text here</p>');
    expect(classify(el('#p'))).toEqual({
      type: 'hit',
      field: null,
      hit: { kind: 'page', hasSelection: false },
    });
    const range = document.createRange();
    range.selectNodeContents(el('#p'));
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    expect(classify(el('#p'))).toMatchObject({ hit: { kind: 'page', hasSelection: true } });
  });
});

describe('actionsFor', () => {
  it('copies the field selection to the clipboard when the browser has no execCommand', () => {
    body('<input id="f" value="abcdef">');
    const field = el('#f') as HTMLInputElement;
    field.setSelectionRange(1, 4);
    actionsFor(field).copy();
    expect(writeText).toHaveBeenCalledWith('bcd');
  });

  it('copies nothing when nothing is selected', () => {
    body('<input id="f" value="abcdef">');
    const field = el('#f') as HTMLInputElement;
    field.setSelectionRange(2, 2);
    actionsFor(field).copy();
    expect(writeText).not.toHaveBeenCalled();
  });

  it('cut removes the selected text after copying it', () => {
    body('<input id="f" value="abcdef">');
    const field = el('#f') as HTMLInputElement;
    field.setSelectionRange(0, 2);
    actionsFor(field).cut();
    expect(writeText).toHaveBeenCalledWith('ab');
  });

  it('selects every character of a field on selectAll', () => {
    body('<input id="f" value="abcdef">');
    const field = el('#f') as HTMLInputElement;
    actionsFor(field).selectAll();
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, 6]);
  });

  it('selects the whole page on selectAll when there is no field', () => {
    body('<p id="p">Hello page</p>');
    actionsFor(null).selectAll();
    expect(window.getSelection()?.toString()).toContain('Hello page');
  });

  it('wires navigation commands to the browser history and page', () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {});
    const forward = vi.spyOn(window.history, 'forward').mockImplementation(() => {});
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const actions = actionsFor(null);
    actions.back();
    actions.forward();
    actions.print();
    expect(back).toHaveBeenCalledTimes(1);
    expect(forward).toHaveBeenCalledTimes(1);
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('copies arbitrary text through the clipboard', () => {
    actionsFor(null).copyText('from a menu');
    expect(writeText).toHaveBeenCalledWith('from a menu');
  });
});

describe('openLink', () => {
  it('opens a web link in a new tab without a referrer', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    actionsFor(null).openLink('https://example.com/page', true);
    expect(open).toHaveBeenCalledWith('https://example.com/page', '_blank', 'noopener,noreferrer');
  });

  it('refuses javascript: and data: addresses', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    actionsFor(null).openLink('javascript:alert(1)', true);
    actionsFor(null).openLink('data:text/html,hi', true);
    expect(open).not.toHaveBeenCalled();
  });
});
