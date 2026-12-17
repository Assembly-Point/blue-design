import { describe, expect, it } from 'vitest';
import { relative, sortTests, toStatus, toTestResults } from './test-results-lib.mjs';

const report = {
  testResults: [
    {
      name: 'C:/repo/packages/core/src/a.test.ts',
      assertionResults: [
        { fullName: 'a works', title: 'works', status: 'passed', duration: 4.4 },
        {
          fullName: 'a breaks',
          title: 'breaks',
          status: 'failed',
          duration: 2,
          failureMessages: ['expected 1 to be 2'],
        },
        { fullName: 'a later', title: 'later', status: 'pending', duration: 0 },
      ],
    },
    {
      name: 'C:/repo/packages/ui/src/b.test.ts',
      assertionResults: [{ title: 'slow', status: 'passed', duration: 900 }],
    },
  ],
};

describe('toStatus', () => {
  it('maps Vitest statuses to pass, fail or skip', () => {
    expect(toStatus('passed')).toBe('pass');
    expect(toStatus('failed')).toBe('fail');
    expect(toStatus('pending')).toBe('skip');
    expect(toStatus('todo')).toBe('skip');
  });
});

describe('sortTests', () => {
  it('puts failures first, then skips, then the slowest passing tests', () => {
    const sorted = sortTests([
      { name: 'fast', status: 'pass', ms: 1 },
      { name: 'skip', status: 'skip', ms: 0 },
      { name: 'boom', status: 'fail', ms: 0 },
      { name: 'slow', status: 'pass', ms: 500 },
    ]);
    expect(sorted.map((t) => t.name)).toEqual(['boom', 'skip', 'slow', 'fast']);
  });
});

describe('toTestResults', () => {
  const out = toTestResults(report, {
    build: '1.2.3',
    ran: '2026-12-17T10:00:00.000Z',
    root: 'C:/repo',
  });

  it('keeps build and run time and uses repo-relative files', () => {
    expect(out.build).toBe('1.2.3');
    expect(out.ran).toBe('2026-12-17T10:00:00.000Z');
    expect(out.tests.every((t) => t.file.startsWith('packages/'))).toBe(true);
  });

  it('lists the failing test first with its error text', () => {
    expect(out.tests[0]).toMatchObject({
      name: 'a breaks',
      status: 'fail',
      error: 'expected 1 to be 2',
    });
  });

  it('uses the slowest passing test before faster ones and rounds durations', () => {
    const passing = out.tests.filter((t) => t.status === 'pass');
    expect(passing.map((t) => t.name)).toEqual(['slow', 'a works']);
    expect(passing[1].ms).toBe(4);
    expect(passing[0].error).toBeUndefined();
  });

  it('falls back to the title when fullName is missing', () => {
    expect(out.tests.map((t) => t.name)).toContain('slow');
  });
});

describe('relative', () => {
  it('strips the root and normalises slashes', () => {
    expect(relative('C:\\repo\\', 'C:\\repo\\x\\y.ts')).toBe('x/y.ts');
    expect(relative('/repo', '/other/y.ts')).toBe('/other/y.ts');
  });
});
