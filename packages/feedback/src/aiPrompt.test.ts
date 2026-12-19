import { describe, expect, it } from 'vitest';
import { createActionLog } from './actionLog';
import { buildAiPrompt } from './aiPrompt';
import { redactSecrets, safeUrl } from './redact';

describe('buildAiPrompt', () => {
  it('opens with the app and version and holds the error details', () => {
    const error = Object.assign(new Error('Boom at save'), { status: 502, code: 'E_UPSTREAM' });
    const prompt = buildAiPrompt(error, {
      app: 'Blue Design',
      version: '1.0.42',
      build: 'abc123',
      doing: 'Saving the visibility list',
      url: '/api/visibility?token=xyz',
      responseBody: '{"error":"bad gateway"}',
      file: '/api/visibility',
      env: 'TestBrowser',
      screen: '/dashboard/',
      now: '2026-12-11T10:00:00Z',
      actions: ['click button "Save"'],
    });
    expect(
      prompt.startsWith('This error happened in Blue Design 1.0.42. Find the cause and fix it.'),
    ).toBe(true);
    for (const expected of [
      'Saving the visibility list',
      'Boom at save',
      'E_UPSTREAM',
      'HTTP status: 502',
      'bad gateway',
      '2026-12-11T10:00:00.000Z',
      '/dashboard/',
      'build abc123',
      'TestBrowser',
      'click button "Save"',
      'Likely file or endpoint: /api/visibility',
    ]) {
      expect(prompt).toContain(expected);
    }
    expect(prompt).not.toContain('xyz');
    expect(prompt).toContain('/api/visibility?token=[redacted]');
  });

  it('removes secrets and personal data everywhere', () => {
    const error = new Error(
      'Failed for alex@example.com with Bearer abcdefghijklmnop and password=hunter2',
    );
    error.stack = 'Error: x\n at f (https://example.test/js/a.js?key=SECRET1:1:1)';
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijk';
    const prompt = buildAiPrompt(error, {
      doing: `Signing in with ${jwt}`,
      responseBody: '{"access_token":"s3cr3t-value","ok":1}',
    });
    for (const leak of ['alex@example.com', 'abcdefghijklmnop', 'hunter2', jwt, 's3cr3t-value']) {
      expect(prompt).not.toContain(leak);
    }
    expect(prompt).toContain('[redacted');
  });

  it('says so when no action was recorded and accepts a plain string as the error', () => {
    const prompt = buildAiPrompt('it broke', { screen: '/', env: 'x', now: 0 });
    expect(prompt).toContain('(none recorded)');
    expect(prompt).toContain('What happened instead:\nit broke');
  });
});

describe('createActionLog', () => {
  it('keeps only the newest entries, each with its clock time', () => {
    const log = createActionLog(10, () => new Date('2026-12-11T10:20:30Z'));
    for (let step = 1; step <= 15; step++) log.record(`step ${step}`);
    const entries = log.list();
    expect(entries).toHaveLength(10);
    expect(entries[0]).toBe('10:20:30 step 6');
    expect(entries[9]).toBe('10:20:30 step 15');
    log.clear();
    expect(log.list()).toEqual([]);
  });

  it('redacts a secret in a label', () => {
    const log = createActionLog();
    log.record('typed password=hunter2');
    expect(log.list()[0]).not.toContain('hunter2');
  });
});

describe('redactSecrets and safeUrl', () => {
  it('leave plain text and plain paths alone', () => {
    expect(redactSecrets('Could not load the dashboard')).toBe('Could not load the dashboard');
    expect(safeUrl('/api/me')).toBe('/api/me');
    expect(redactSecrets(undefined)).toBe('');
  });

  it('keeps parameter names and the origin, drops values', () => {
    expect(safeUrl('https://example.test/a/b?x=1&y=2')).toBe(
      'https://example.test/a/b?x=[redacted]&y=[redacted]',
    );
  });
});
