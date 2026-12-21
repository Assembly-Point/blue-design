import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TextDiff, type TextDiffLabels } from './TextDiff';

const labels: TextDiffLabels = {
  before: 'Now',
  after: 'After',
  removed: 'Removed',
  added: 'Added',
  summary: (r, a) => `${r} removed, ${a} added`,
  unchanged: 'No change',
};

const render = (before: string, after: string, mode?: 'split' | 'inline') =>
  renderToStaticMarkup(createElement(TextDiff, { before, after, labels, mode }));

describe('TextDiff', () => {
  it('shows removed words in <del> and added words in <ins>, with spoken markers', () => {
    const html = render('fix the tilte', 'fix the title');
    expect(html).toMatch(/<del[^>]*><span class="sr-only">Removed: <\/span>tilte<\/del>/);
    expect(html).toMatch(/<ins[^>]*><span class="sr-only">Added: <\/span>title<\/ins>/);
    expect(html).toContain('1 removed, 1 added');
  });

  it('renders text as text, never as markup', () => {
    const html = render('<b>bold</b>', '<i>bold</i>');
    expect(html).not.toContain('<b>');
    expect(html).toContain('&lt;b&gt;');
  });

  it('says so when nothing changed and draws no marks', () => {
    const html = render('same words', 'same words');
    expect(html).toContain('No change');
    expect(html).not.toContain('<del');
    expect(html).not.toContain('<ins');
  });

  it('inline mode draws one pane with both marks', () => {
    const html = render('a b', 'a c', 'inline');
    expect(html).not.toContain('>Now<');
    expect(html).toContain('<del');
    expect(html).toContain('<ins');
  });

  it('split mode labels both panes', () => {
    const html = render('a', 'b');
    expect(html).toContain('>Now<');
    expect(html).toContain('>After<');
  });

  it('keeps line breaks and groups neighbouring changed words in one mark', () => {
    const html = render('a\nold words here', 'a\nnew text here');
    expect(html).toContain('a\n');
    expect(html.match(/<del/g)?.length).toBe(1);
    expect(html).toContain('old words</del>');
  });
});
