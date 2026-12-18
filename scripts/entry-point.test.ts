import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script
import { isEntryPoint } from './entry-point.mjs';

const script = resolve('scripts', 'check-button-icons.mjs');
const url = pathToFileURL(script).href;

describe('isEntryPoint', () => {
  it('is true when the script path is given with native separators (backslashes on Windows)', () => {
    expect(isEntryPoint(url, join('scripts', 'check-button-icons.mjs'))).toBe(true);
    expect(isEntryPoint(url, script)).toBe(true);
  });

  it('is true when the same path uses forward slashes, as Git Bash passes it', () => {
    expect(isEntryPoint(url, script.split(sep).join('/'))).toBe(true);
  });

  it('is false for another script and when no argument was given (imported by a test)', () => {
    expect(isEntryPoint(url, join('scripts', 'check-layers.mjs'))).toBe(false);
    expect(isEntryPoint(url, undefined)).toBe(false);
  });
});
