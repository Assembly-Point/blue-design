import { describe, expect, it } from 'vitest';
import { createLog } from './debug-log';

describe('log clear with undo', () => {
  it('clear empties the log and restore brings every line back', () => {
    const log = createLog();
    log.add('info', 'a', 'first');
    log.add('error', 'b', 'second');
    const saved = log.all();
    log.clear();
    expect(log.all()).toHaveLength(0);
    log.restore(saved);
    expect(log.all().map((e) => e.msg)).toEqual(['first', 'second']);
  });
});
