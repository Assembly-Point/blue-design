import { describe, expect, it } from 'vitest';
import { bootSteps } from './bootSteps';

const labels = { code: 'Code', page: 'Page' };
const states = (phase: Parameters<typeof bootSteps>[0]) =>
  bootSteps(phase, labels).map((s) => s.state);

describe('bootSteps', () => {
  it('runs the code step first and keeps the page step waiting', () => {
    expect(states('code')).toEqual(['running', 'pending']);
  });

  it('marks the code step done once the app chunk loaded', () => {
    expect(states('page')).toEqual(['done', 'running']);
  });

  it('flags the code step as failed when the chunk did not load', () => {
    expect(states('failed')).toEqual(['error', 'pending']);
  });
});
