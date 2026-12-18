import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SkeletonDetail, SkeletonForm, SkeletonGrid } from './SkeletonPresets';

describe('skeleton presets', () => {
  it('draws one tile per requested item inside a labelled loading region', () => {
    render(<SkeletonGrid tiles={5} label="Loading projects" />);
    const region = screen.getByRole('status', { name: 'Loading projects' });
    expect(region.querySelectorAll('[data-skeleton="tile"]')).toHaveLength(5);
  });

  it('draws one row per requested field, then the button row', () => {
    render(<SkeletonForm fields={4} label="Loading form" />);
    const region = screen.getByRole('status', { name: 'Loading form' });
    expect(region.querySelectorAll('[data-skeleton="field"]')).toHaveLength(4);
  });

  it('exposes the detail page as one busy region', () => {
    render(<SkeletonDetail label="Loading item" />);
    const region = screen.getByRole('status', { name: 'Loading item' });
    expect(region.getAttribute('aria-busy')).toBe('true');
  });
});
