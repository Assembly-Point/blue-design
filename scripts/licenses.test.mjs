/**
 * licenses.test.mjs: the licences file carries each package's description.
 * Why: the licences table shows what each package does, so the build must read it from package.json.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { collectLicenses } from './licenses.mjs';

let root;

function addPackage(name, fields) {
  const dir = join(root, 'node_modules', name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, ...fields }));
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'licenses-'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('collectLicenses description', () => {
  it('returns the description trimmed from package.json', () => {
    addPackage('left-pad', {
      version: '1.3.0',
      license: 'MIT',
      description: '  String left pad.  ',
    });
    const [pkg] = collectLicenses(join(root, 'node_modules'));
    expect(pkg.description).toBe('String left pad.');
  });

  it('gives an empty description when the package has none', () => {
    addPackage('bare', { version: '0.1.0', license: 'ISC' });
    const [pkg] = collectLicenses(join(root, 'node_modules'));
    expect(pkg.description).toBe('');
  });

  it('keeps the description of each scoped package with its own name', () => {
    addPackage('@scope/one', { version: '1.0.0', license: 'MIT', description: 'First.' });
    addPackage('@scope/two', { version: '2.0.0', license: 'MIT', description: 'Second.' });
    const packages = collectLicenses(join(root, 'node_modules'));
    expect(packages.map((p) => [p.name, p.description])).toEqual([
      ['@scope/one', 'First.'],
      ['@scope/two', 'Second.'],
    ]);
  });
});
