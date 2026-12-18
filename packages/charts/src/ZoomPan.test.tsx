import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ZoomPan } from './ZoomPan';

function setup(plainWheel?: boolean) {
  const onZoom = vi.fn();
  render(
    <ZoomPan
      label="Graph"
      zoomed
      plainWheel={plainWheel}
      onZoom={onZoom}
      onPan={() => {}}
      onReset={() => {}}
    >
      <span>content</span>
    </ZoomPan>,
  );
  return { onZoom, area: screen.getByRole('group') };
}

describe('ZoomPan wheel', () => {
  it('zooms in on a plain wheel up when plainWheel is set', () => {
    const { onZoom, area } = setup(true);
    fireEvent.wheel(area, { deltaY: -100, clientX: 0, clientY: 0 });
    expect(onZoom).toHaveBeenCalledTimes(1);
    expect(onZoom.mock.calls[0]?.[0]).toBeGreaterThan(1);
  });

  it('zooms out on a plain wheel down when plainWheel is set', () => {
    const { onZoom, area } = setup(true);
    fireEvent.wheel(area, { deltaY: 100, clientX: 0, clientY: 0 });
    expect(onZoom).toHaveBeenCalledTimes(1);
    expect(onZoom.mock.calls[0]?.[0]).toBeLessThan(1);
  });

  it('still zooms with Ctrl and the wheel when plainWheel is set', () => {
    const { onZoom, area } = setup(true);
    fireEvent.wheel(area, { deltaY: -100, ctrlKey: true, clientX: 0, clientY: 0 });
    expect(onZoom).toHaveBeenCalledTimes(1);
  });

  it('leaves a plain wheel alone by default, so the page keeps scrolling', () => {
    const { onZoom, area } = setup();
    fireEvent.wheel(area, { deltaY: -100, clientX: 0, clientY: 0 });
    expect(onZoom).not.toHaveBeenCalled();
  });
});
