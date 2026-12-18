import { describe, expect, it } from 'vitest';
import { DEFAULT_FARM, readFarm } from './farmPrefs';

describe('farm settings', () => {
  it('starts on Ferme Bleuet with the ripe, frost and timer alerts on', () => {
    expect(readFarm(null)).toEqual(DEFAULT_FARM);
    expect(DEFAULT_FARM.farm).toBe('Ferme Bleuet');
    expect(DEFAULT_FARM.alerts).toEqual({ ripe: true, frost: true, rain: false, timer: true });
  });

  it('keeps a valid saved value and repairs each damaged field alone', () => {
    const saved = readFarm({ farm: 'Ferme du Lac', alerts: { ripe: false } as never });
    expect(saved.farm).toBe('Ferme du Lac');
    expect(saved.alerts.ripe).toBe(false);
    expect(saved.alerts.frost).toBe(true);
    const bad = readFarm({ farm: 12 as never, alerts: { frost: 'yes' } as never });
    expect(bad.farm).toBe('Ferme Bleuet');
    expect(bad.alerts.frost).toBe(true);
  });

  it('lets the name be typed word by word, with its spaces', () => {
    expect(readFarm({ farm: 'Ferme ' }).farm).toBe('Ferme ');
  });
});
