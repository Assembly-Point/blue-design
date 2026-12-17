import { describe, expect, it } from 'vitest';
import { defaultPreferences, parsePreferences, updatePreferences } from './model';

const data = { profile: { name: 'Alex', color: '#2f81f7' }, preferences: defaultPreferences };

describe('preferences: units, scale and notification choices', () => {
  it('starts metric, 100 percent, toasts and inbox on, sounds off', () => {
    expect(defaultPreferences.units).toBe('metric');
    expect(defaultPreferences.scale).toBe(100);
    expect(defaultPreferences).toMatchObject({
      notifyToasts: true,
      notifyInbox: true,
      notifySounds: false,
    });
  });

  it('keeps imperial and rejects an unknown unit', () => {
    expect(parsePreferences({ units: 'imperial' }).units).toBe('imperial');
    expect(parsePreferences({ units: 'stone' }).units).toBe('metric');
  });

  it('clamps the scale to the 90 to 120 range by falling back per field', () => {
    expect(parsePreferences({ scale: 110 }).scale).toBe(110);
    expect(parsePreferences({ scale: 150 }).scale).toBe(100);
    expect(parsePreferences({ scale: 92.5 }).scale).toBe(100);
  });

  it('maps an old single notifications switch onto toasts and inbox', () => {
    const off = parsePreferences({ notifications: false });
    expect(off).toMatchObject({ notifyToasts: false, notifyInbox: false });
    expect(parsePreferences({ notifications: true }).notifyToasts).toBe(true);
  });

  it('updates one notification choice without touching the others', () => {
    const next = updatePreferences(data, { notifySounds: true });
    expect(next.preferences).toMatchObject({
      notifySounds: true,
      notifyToasts: true,
      notifyInbox: true,
    });
    expect(next.profile).toEqual(data.profile);
  });
});
