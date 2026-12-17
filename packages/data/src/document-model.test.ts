import { describe, expect, it } from 'vitest';
import { readDocument, sanitizeHtml, wordCount, writeDocument } from './document-model';
import type { KeyValueStore } from './entity-store';

function memoryStore(
  initial: Record<string, string> = {},
): KeyValueStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('sanitizeHtml', () => {
  it('keeps whitelisted tags and drops attributes', () => {
    expect(sanitizeHtml('<b class="x" onclick="evil()">hi</b>')).toBe('<b>hi</b>');
  });

  it('removes script and image tags but keeps their text', () => {
    expect(sanitizeHtml('<script>alert(1)</script>ok')).toBe('alert(1)ok');
    expect(sanitizeHtml('<img src=x onerror=alert(1)>')).toBe('');
  });

  it('escapes a stray less-than sign', () => {
    expect(sanitizeHtml('1 < 2 and <b>x</b>')).toBe('1 &lt; 2 and <b>x</b>');
  });

  it('keeps headings and lists', () => {
    expect(sanitizeHtml('<h2>Title</h2><ul><li>one</li></ul>')).toBe(
      '<h2>Title</h2><ul><li>one</li></ul>',
    );
  });
});

describe('readDocument and writeDocument', () => {
  const key = 'doc:1';

  it('returns an empty document with the default title when nothing is saved', () => {
    expect(readDocument(memoryStore(), key, 'Notes')).toEqual({
      title: 'Notes',
      html: '',
      updated: null,
    });
  });

  it('round-trips title, html and updated time', () => {
    const store = memoryStore();
    writeDocument(store, key, {
      title: 'Plan',
      html: '<h1>Plan</h1><p>Step <b>one</b></p>',
      updated: '2026-12-17T10:00:00.000Z',
    });
    expect(readDocument(store, key)).toEqual({
      title: 'Plan',
      html: '<h1>Plan</h1><p>Step <b>one</b></p>',
      updated: '2026-12-17T10:00:00.000Z',
    });
  });

  it('sanitizes html that was written by hand or by an older version', () => {
    const store = memoryStore({
      [key]: JSON.stringify({ title: 'T', html: '<b onmouseover="x">a</b><script>no</script>' }),
    });
    expect(readDocument(store, key).html).toBe('<b>a</b>no');
  });

  it('writes sanitized html to the store', () => {
    const store = memoryStore();
    writeDocument(store, key, { title: 'T', html: '<i onclick="x">a</i>', updated: null });
    expect(JSON.parse(store.data.get(key) ?? '{}').html).toBe('<i>a</i>');
  });

  it('falls back to an empty document on corrupt or mistyped data', () => {
    expect(readDocument(memoryStore({ [key]: '{not json' }), key, 'Fallback').title).toBe(
      'Fallback',
    );
    expect(readDocument(memoryStore({ [key]: '{"title":3}' }), key, 'Fallback').html).toBe('');
  });
});

describe('wordCount', () => {
  it('counts words in the text, not the markup', () => {
    expect(wordCount('<h1>Hello</h1><p>big&nbsp;world</p>')).toBe(3);
  });

  it('is zero for an empty body', () => {
    expect(wordCount('<br>')).toBe(0);
  });
});
