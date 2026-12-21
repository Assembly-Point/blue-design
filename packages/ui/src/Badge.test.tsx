import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge icon', () => {
  it('draws the icon before the text and hides it from screen readers', () => {
    const html = renderToString(
      createElement(
        Badge,
        { tone: 'ok', icon: createElement('svg', { 'data-testid': 'i' }) },
        'Done',
      ),
    );
    expect(html).toMatch(/aria-hidden="true"[^>]*><svg[^>]*><\/svg><\/span>Done/);
    expect(html).toContain('inline-flex');
  });
  it('stays a plain inline label without an icon', () => {
    const html = renderToString(createElement(Badge, { tone: 'warn' }, 'Beta'));
    expect(html).toContain('inline-block');
    expect(html).not.toContain('aria-hidden');
    expect(html).toContain('>Beta<');
  });
});
