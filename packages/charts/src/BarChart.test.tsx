import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BarChart } from './BarChart';

const data = [
  { id: 'mon', label: 'Lun', value: 1200 },
  { id: 'tue', label: 'Mar', value: 350 },
];

describe('BarChart per-bar title and accessible name', () => {
  beforeEach(() => {
    // jsdom has no layout: give the chart a width so it draws its SVG.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 200,
      top: 0,
      left: 0,
      right: 400,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('gives each bar a title with its label and formatted value', () => {
    const { container } = render(<BarChart title="Visites" data={data} />);
    const titles = [...container.querySelectorAll('svg rect > title')].map((n) => n.textContent);
    expect(titles).toHaveLength(2);
    expect(titles[0]).toMatch(/Lun\D+1200$/);
    expect(titles[1]).toMatch(/Mar\D+350$/);
  });

  it('exposes the same text as the accessible name of each bar', () => {
    const { container } = render(<BarChart title="Visites" data={data} />);
    const bars = [...container.querySelectorAll('svg rect[tabindex="0"]')];
    expect(bars).toHaveLength(2);
    expect(bars[0]?.getAttribute('aria-label')).toBe(
      container.querySelectorAll('svg rect > title')[0]?.textContent,
    );
    expect(
      screen.getAllByRole('img').some((n) => n.getAttribute('aria-label')?.includes('350')),
    ).toBe(true);
  });

  it('labels the whole chart with its title as a summary image', () => {
    const { container } = render(<BarChart title="Visites" data={data} />);
    const svg = container.querySelector('svg[role="img"]');
    expect(svg?.getAttribute('aria-label')).toBe('Visites');
  });
});
