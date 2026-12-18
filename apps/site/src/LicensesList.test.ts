import { describe, expect, it } from 'vitest';
import { sortPackages } from './LicensesList';

const packages = [
  { name: 'vite', version: '6.0.0', license: 'MIT', description: 'Build tool.' },
  { name: 'zod', version: '3.0.0', license: 'MIT', description: 'Schemas.' },
  { name: 'hono', version: '4.0.0', license: 'MIT', description: '' },
  { name: 'lucide', version: '1.0.0', license: 'ISC', description: 'Icons.' },
];

const names = (list: { name: string }[]) => list.map((p) => p.name);

describe('sortPackages', () => {
  it('sorts by name ascending and descending', () => {
    expect(names(sortPackages(packages, 'name', 'asc'))).toEqual(['hono', 'lucide', 'vite', 'zod']);
    expect(names(sortPackages(packages, 'name', 'desc'))).toEqual([
      'zod',
      'vite',
      'lucide',
      'hono',
    ]);
  });

  it('sorts by licence, breaking ties by name', () => {
    expect(names(sortPackages(packages, 'license', 'asc'))).toEqual([
      'lucide',
      'hono',
      'vite',
      'zod',
    ]);
  });

  it('puts packages without a description first when sorting ascending', () => {
    expect(names(sortPackages(packages, 'description', 'asc'))[0]).toBe('hono');
  });

  it('does not change the list it was given', () => {
    const before = names(packages);
    sortPackages(packages, 'version', 'desc');
    expect(names(packages)).toEqual(before);
  });
});
