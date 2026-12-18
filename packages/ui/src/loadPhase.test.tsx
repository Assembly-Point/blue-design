import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingView } from './LoadingView';
import { resolveLoadPhase, useLastValue } from './loadPhase';

describe('resolveLoadPhase', () => {
  it('shows loading until there is any content', () => {
    expect(resolveLoadPhase({ hasData: false, isPending: true })).toBe('loading');
  });

  it('keeps the old content on screen while a refresh runs', () => {
    expect(resolveLoadPhase({ hasData: true, isFetching: true, isPending: false })).toBe(
      'refreshing',
    );
  });

  it('never hides content behind an error when a refresh fails', () => {
    expect(resolveLoadPhase({ hasData: true, isError: true, isFetching: false })).toBe('ready');
  });

  it('shows the error only when there is nothing to show', () => {
    expect(resolveLoadPhase({ hasData: false, isError: true })).toBe('error');
  });
});

describe('useLastValue', () => {
  it('keeps the last defined value while the source has none', () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: string | undefined }) => useLastValue(value),
      { initialProps: { value: 'first' as string | undefined } },
    );
    expect(result.current).toBe('first');
    rerender({ value: undefined });
    expect(result.current).toBe('first');
    rerender({ value: 'second' });
    expect(result.current).toBe('second');
  });
});

describe('LoadingView', () => {
  it('shows the skeleton and hides the content until data arrives', () => {
    render(
      <LoadingView state={{ hasData: false, isPending: true }} skeleton={<p>Skeleton block</p>}>
        <p>Real rows</p>
      </LoadingView>,
    );
    expect(screen.getByText('Skeleton block')).toBeTruthy();
    expect(screen.queryByText('Real rows')).toBeNull();
  });

  it('keeps the content visible and busy during a refresh', () => {
    render(
      <LoadingView
        state={{ hasData: true, isFetching: true, isPending: false }}
        skeleton={<p>Skeleton block</p>}
      >
        <p>Real rows</p>
      </LoadingView>,
    );
    expect(screen.queryByText('Skeleton block')).toBeNull();
    expect(screen.getByText('Real rows')).toBeTruthy();
    expect(screen.getByText('Real rows').parentElement?.getAttribute('aria-busy')).toBe('true');
  });
});
