import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OWNED_ATTR } from './headDedupe.js';
import { Meta } from './react.js';

const input = {
  app: 'Blue Design',
  page: 'Brand',
  description: 'Blue Design: components, tokens and a wiki.',
  url: 'https://alderoberge.com/design/brand',
  image: { url: 'https://alderoberge.com/design/og/brand.png', alt: 'Blue Design brand card' },
};

describe('<Meta> in the document head', () => {
  beforeEach(() => {
    // The static head that index.html or the Worker already wrote before the app mounted.
    document.head.innerHTML =
      '<title>Old</title><meta property="og:title" content="Old"><meta name="description" content="Old">';
  });

  afterEach(() => {
    cleanup();
    document.head.innerHTML = '';
  });

  it('leaves one og:title and it is the one Meta rendered', () => {
    render(<Meta {...input} />);
    const ogTitles = document.head.querySelectorAll('meta[property="og:title"]');
    expect(ogTitles).toHaveLength(1);
    expect(ogTitles[0]?.getAttribute('content')).toBe('Blue Design · Brand');
    expect(ogTitles[0]?.hasAttribute(OWNED_ATTR)).toBe(true);
  });

  it('leaves one description and one title element', () => {
    render(<Meta {...input} />);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('title')).toHaveLength(1);
    expect(document.title).toBe('Blue Design · Brand');
  });
});
