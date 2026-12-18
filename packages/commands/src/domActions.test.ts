// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { actionsFor, classify, textField } from './domActions';

const mount = (html: string): HTMLElement => {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.appendChild(host);
  return host;
};

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('textField', () => {
  it('finds text inputs and textareas, and ignores buttons and checkboxes', () => {
    const host = mount(
      '<input id="a" type="text"><textarea id="b"></textarea><input id="c" type="checkbox"><input id="d" type="submit">',
    );
    expect(textField(host.querySelector('#a') as Node)?.id).toBe('a');
    expect(textField(host.querySelector('#b') as Node)?.id).toBe('b');
    expect(textField(host.querySelector('#c') as Node)).toBeNull();
    expect(textField(host.querySelector('#d') as Node)).toBeNull();
  });
});

describe('classify', () => {
  it('reads a selection inside a field and the read-only state', () => {
    const host = mount('<input id="a" value="Duke berries"><input id="b" value="x" readonly>');
    const a = host.querySelector('#a') as HTMLInputElement;
    a.setSelectionRange(0, 4);
    const hit = classify(a);
    expect(hit).toMatchObject({
      type: 'hit',
      hit: { kind: 'field', readOnly: false, hasSelection: true },
    });
    const ro = classify(host.querySelector('#b') as Node);
    expect(ro).toMatchObject({ hit: { kind: 'field', readOnly: true, hasSelection: false } });
  });

  it('lets a data-ctx mark win over the link around it', () => {
    const host = mount(
      '<a href="https://example.com"><span id="m" data-ctx="field" data-ctx-id="f1" data-ctx-label="Champ du Ruisseau">x</span></a>',
    );
    expect(classify(host.querySelector('#m') as Node)).toEqual({
      type: 'mark',
      mark: { kind: 'field', id: 'f1', label: 'Champ du Ruisseau' },
    });
  });

  it('names an image after its alt text and keeps the link around it', () => {
    const host = mount(
      '<a href="https://example.com/shop"><img id="i" src="https://example.com/pie.png" alt="Blueberry pie"></a>',
    );
    const result = classify(host.querySelector('#i') as Node);
    expect(result).toMatchObject({
      hit: {
        kind: 'image',
        name: 'Blueberry-pie',
        src: 'https://example.com/pie.png',
        linkHref: 'https://example.com/shop',
      },
    });
  });

  it('falls back to the file name of an image without alt text', () => {
    const host = mount('<img id="i" src="https://example.com/photos/bush.jpg">');
    expect(classify(host.querySelector('#i') as Node)).toMatchObject({ hit: { name: 'bush.jpg' } });
  });

  it('classifies a plain link, and anything else as the page', () => {
    const host = mount('<a id="l" href="https://example.com/a">go</a><p id="p">text</p>');
    expect(classify(host.querySelector('#l') as Node)).toMatchObject({
      hit: { kind: 'link', href: 'https://example.com/a' },
    });
    expect(classify(host.querySelector('#p') as Node)).toMatchObject({
      hit: { kind: 'page', hasSelection: false },
    });
  });
});

describe('actionsFor', () => {
  it('opens only web links, in a new tab when asked, never javascript: addresses', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const actions = actionsFor(null);
    actions.openLink('javascript:alert(1)', true);
    actions.openLink('data:text/html,hi', true);
    expect(open).not.toHaveBeenCalled();
    actions.openLink('https://example.com/x', true);
    expect(open).toHaveBeenCalledWith('https://example.com/x', '_blank', 'noopener,noreferrer');
  });

  it('copies the field selection through the clipboard when execCommand is missing', () => {
    const host = mount('<input id="a" value="Liberty berries">');
    const input = host.querySelector('#a') as HTMLInputElement;
    input.setSelectionRange(0, 7);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText, readText: vi.fn() },
      configurable: true,
    });
    Object.defineProperty(document, 'execCommand', { value: undefined, configurable: true });
    actionsFor(input).copy();
    expect(writeText).toHaveBeenCalledWith('Liberty');
  });

  it('copies the text given to copyText and selects the whole field', () => {
    const host = mount('<input id="a" value="Bluecrop">');
    const input = host.querySelector('#a') as HTMLInputElement;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText, readText: vi.fn() },
      configurable: true,
    });
    const actions = actionsFor(input);
    actions.copyText('https://example.com');
    expect(writeText).toHaveBeenCalledWith('https://example.com');
    actions.selectAll();
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe('Bluecrop'.length);
  });

  it('saves an image through a temporary download link', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    actionsFor(null).saveImage('https://example.com/pie.png', 'pie.png');
    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('a[download]')).toBeNull();
  });
});
