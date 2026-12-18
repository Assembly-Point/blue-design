import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs script without type declarations
import { collectLicenses } from './licenses.mjs';

type Pkg = { name: string; version: string; license: string; description: string };

function fixtureNodeModules(packages: Record<string, object>): string {
  const root = mkdtempSync(join(tmpdir(), 'licenses-'));
  const nodeModules = join(root, 'node_modules');
  for (const [dir, json] of Object.entries(packages)) {
    mkdirSync(join(nodeModules, dir), { recursive: true });
    writeFileSync(join(nodeModules, dir, 'package.json'), JSON.stringify(json));
  }
  return nodeModules;
}

describe('collectLicenses', () => {
  it('keeps the description of each package, trimmed', () => {
    const nodeModules = fixtureNodeModules({
      react: { name: 'react', version: '19.0.0', license: 'MIT', description: '  UI library.  ' },
    });
    const [pkg] = collectLicenses(nodeModules) as Pkg[];
    expect(pkg).toEqual({
      name: 'react',
      version: '19.0.0',
      license: 'MIT',
      description: 'UI library.',
    });
  });

  it('gives an empty description when the package has none, so the row is kept', () => {
    const nodeModules = fixtureNodeModules({
      'no-text': { name: 'no-text', version: '1.0.0', license: 'ISC' },
    });
    expect(collectLicenses(nodeModules) as Pkg[]).toEqual([
      { name: 'no-text', version: '1.0.0', license: 'ISC', description: '' },
    ]);
  });

  it('sorts packages by name, then by version', () => {
    const nodeModules = fixtureNodeModules({
      b: { name: 'b', version: '1.0.0', license: 'MIT', description: 'B' },
      a: { name: 'a', version: '2.0.0', license: 'MIT', description: 'A2' },
      'a-old': { name: 'a', version: '1.0.0', license: 'MIT', description: 'A1' },
    });
    const names = (collectLicenses(nodeModules) as Pkg[]).map((p) => `${p.name}@${p.version}`);
    expect(names).toEqual(['a@1.0.0', 'a@2.0.0', 'b@1.0.0']);
  });
});
