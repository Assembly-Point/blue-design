import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  BarsDemo,
  DonutDemo,
  demoGrid,
  demoSeries,
  EditorDemo,
  ForceDemo,
  StatsDemo,
} from './componentDemos';

describe('farm chart data', () => {
  it('picks nothing at night and most in the morning', () => {
    for (const s of demoSeries().series) {
      expect(s.values).toHaveLength(24);
      expect(s.values[2]).toBe(0);
      expect(Math.max(...s.values)).toBeGreaterThan(0);
    }
  });

  it('is the same on every call', () => {
    expect(demoSeries().series).toEqual(demoSeries().series);
    expect(demoGrid()).toEqual(demoGrid());
  });

  it('has 7 days of 24 hours, never negative', () => {
    const grid = demoGrid();
    expect(grid).toHaveLength(7);
    for (const day of grid) {
      expect(day).toHaveLength(24);
      expect(Math.min(...day)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('farm chart demos', () => {
  it('show the buyers, the stat tiles, the meters and the irrigation graph', () => {
    render(
      <>
        <BarsDemo />
        <DonutDemo />
        <StatsDemo />
        <StatsDemo meters />
        <ForceDemo view="list" />
        <EditorDemo tone="calm" />
      </>,
    );
    expect(screen.getAllByRole('img').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Coopérative du Lac/).length).toBeGreaterThan(0);
  });
});
