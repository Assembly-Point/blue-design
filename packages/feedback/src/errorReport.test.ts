import { describe, expect, it } from 'vitest';
import { buildErrorReport } from './errorReport';

describe('buildErrorReport', () => {
  it('includes error, route, build and user agent', () => {
    const r = buildErrorReport(new TypeError('bad'), {
      route: '/a?b=1',
      build: 'abc123',
      userAgent: 'UA/1',
    });
    expect(r).toContain('Error: TypeError: bad');
    expect(r).toContain('Route: /a?b=1');
    expect(r).toContain('Build: abc123');
    expect(r).toContain('User agent: UA/1');
  });
  it('accepts non-Error values', () => {
    expect(buildErrorReport('oops', { route: '/', userAgent: 'u' })).toContain(
      'Error: Error: oops',
    );
  });
});
