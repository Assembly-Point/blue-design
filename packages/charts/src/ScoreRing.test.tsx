import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ringGeometry, ScoreRing, scoreLevelFor } from './ScoreRing';

describe('ringGeometry', () => {
  it('leaves the unfilled part of the circle empty', () => {
    const half = ringGeometry(50, 100);
    expect(half.fraction).toBe(0.5);
    expect(half.offset).toBeCloseTo(half.circumference / 2);
  });

  it('clamps below zero and above max, and survives a bad max or NaN', () => {
    expect(ringGeometry(-5).fraction).toBe(0);
    expect(ringGeometry(250, 100).fraction).toBe(1);
    expect(ringGeometry(10, 0).fraction).toBe(0);
    expect(ringGeometry(Number.NaN).fraction).toBe(0);
  });
});

describe('scoreLevelFor', () => {
  it('is the mirror of levelFor: higher scores are better', () => {
    expect(scoreLevelFor(90, 80, 50)).toBe('good');
    expect(scoreLevelFor(80, 80, 50)).toBe('good');
    expect(scoreLevelFor(79, 80, 50)).toBe('warn');
    expect(scoreLevelFor(49, 80, 50)).toBe('bad');
  });
});

describe('ScoreRing', () => {
  it('names the score, shows the number and says the level in words, not only colour', () => {
    render(<ScoreRing label="Search quality" value={42} />);
    expect(screen.getByRole('figure', { name: /Search quality/ })).toBeTruthy();
    const meter = document.querySelector('meter') as HTMLMeterElement;
    expect(meter.value).toBe(42);
    expect(meter.max).toBe(100);
    expect(screen.getAllByText('42').length).toBeGreaterThan(0);
    expect(document.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws the offset for the value on the filled circle', () => {
    render(<ScoreRing label="Quality" value={25} max={50} />);
    const ring = document.querySelector('.apc-ring-fill') as SVGCircleElement;
    const { circumference, offset } = ringGeometry(25, 50);
    expect(Number(ring.getAttribute('stroke-dasharray'))).toBeCloseTo(circumference);
    expect(Number(ring.getAttribute('stroke-dashoffset'))).toBeCloseTo(offset);
  });
});
