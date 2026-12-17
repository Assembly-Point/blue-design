import { describe, expect, it } from 'vitest';
import { libraryIdForName, parseLibraries, serializeLibraries } from './comparisonLibraries';

describe('comparison libraries', () => {
  it('shows every library when the URL has no choice', () => {
    expect([...parseLibraries('')].sort()).toEqual(['antd', 'chakra', 'mui', 'shadcn']);
  });

  it('keeps only the libraries named in the URL and ignores unknown ids', () => {
    expect([...parseLibraries('?libs=mui,nope,antd')].sort()).toEqual(['antd', 'mui']);
  });

  it('leaves the parameter out when everything is on', () => {
    const all = parseLibraries('');
    expect(serializeLibraries(all)).toBeNull();
  });

  it('round-trips a partial choice through the URL value', () => {
    const value = serializeLibraries(new Set(['chakra', 'shadcn']));
    expect(value).toBe('shadcn,chakra');
    expect([...parseLibraries(`?libs=${value}`)].sort()).toEqual(['chakra', 'shadcn']);
  });

  it('maps display names to ids and leaves unknown names unhidden', () => {
    expect(libraryIdForName('Ant Design')).toBe('antd');
    expect(libraryIdForName('Something else')).toBeUndefined();
  });
});
