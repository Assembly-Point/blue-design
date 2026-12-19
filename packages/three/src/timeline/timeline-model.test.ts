import { describe, expect, it } from 'vitest';
import {
  activeStop,
  advance,
  formatReadout,
  glideDuration,
  nextStop,
  planGlide,
  snapValue,
} from './timeline-model';

const stops = [
  { id: 'closed', value: 0 },
  { id: 'open', value: 90 },
  { id: 'flat', value: 180 },
];

describe('nextStop', () => {
  it('goes to the next stop above and below', () => {
    expect(nextStop(stops, 60, 1)?.value).toBe(90);
    expect(nextStop(stops, 60, -1)?.value).toBe(0);
  });
  it('counts a stop you sit on as passed', () => {
    expect(nextStop(stops, 90, 1)?.value).toBe(180);
    expect(nextStop(stops, 90, -1)?.value).toBe(0);
  });
  it('is null at the ends', () => {
    expect(nextStop(stops, 180, 1)).toBeNull();
    expect(nextStop(stops, 0, -1)).toBeNull();
  });
});

describe('planGlide', () => {
  it('starts over from the first stop when playing forward at the end', () => {
    expect(planGlide(stops, 180, 1)).toEqual({ from: 0, to: 90 });
  });
  it('does nothing backwards at the start', () => {
    expect(planGlide(stops, 0, -1)).toBeNull();
  });
});

describe('advance', () => {
  it('moves by speed and stops exactly on the target', () => {
    expect(advance(0, 90, 1, 0.5)).toEqual({ value: 25, done: false });
    expect(advance(80, 90, 2, 1)).toEqual({ value: 90, done: true });
    expect(advance(100, 90, 1, 0.1)).toEqual({ value: 95, done: false });
    expect(advance(91, 90, 1, 1)).toEqual({ value: 90, done: true });
  });
  it('takes longer at a slower speed', () => {
    expect(glideDuration(0, 90, 1)).toBeCloseTo(1.8);
    expect(glideDuration(0, 90, 0.5)).toBeCloseTo(3.6);
  });
});

describe('readout and snapping', () => {
  it('prints whole and half values', () => {
    expect(formatReadout(90, '°')).toBe('90°');
    expect(formatReadout(22.5, '°')).toBe('22.5°');
  });
  it('snaps to the step inside the range', () => {
    expect(snapValue(22.3, 0, 180, 0.5)).toBe(22.5);
    expect(snapValue(400, 0, 180, 0.5)).toBe(180);
    expect(activeStop(stops, 90.2)?.id).toBe('open');
    expect(activeStop(stops, 60)).toBeNull();
  });
});
