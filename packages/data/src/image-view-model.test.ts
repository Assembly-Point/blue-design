import { describe, expect, it } from 'vitest';
import {
  actualSizeZoom,
  boxPercent,
  clampViewZoom,
  counterParts,
  rotateBy,
  toggleImageLayer,
  visibleBoxes,
  visibleCount,
  wrapIndex,
  zoomStep,
} from './image-view-model';

describe('image viewer zoom', () => {
  it('clamps the zoom between 0.1 and 8', () => {
    expect(clampViewZoom(0.01)).toBe(0.1);
    expect(clampViewZoom(50)).toBe(8);
    expect(clampViewZoom(2)).toBe(2);
    expect(clampViewZoom(Number.NaN)).toBe(1);
  });

  it('zooms in and out by a step and stays clamped', () => {
    expect(zoomStep(1, 'in')).toBeCloseTo(1.25);
    expect(zoomStep(1, 'out')).toBeCloseTo(0.8);
    expect(zoomStep(8, 'in')).toBe(8);
    expect(zoomStep(0.1, 'out')).toBe(0.1);
  });

  it('gives the real pixel size zoom, or null until sizes are known', () => {
    expect(actualSizeZoom(4000, 1000)).toBe(4);
    expect(actualSizeZoom(100000, 100)).toBe(8);
    expect(actualSizeZoom(0, 1000)).toBeNull();
    expect(actualSizeZoom(1000, 0)).toBeNull();
  });
});

describe('image viewer rotation', () => {
  it('rotates clockwise and anticlockwise and wraps at 360', () => {
    expect(rotateBy(0, 1)).toBe(90);
    expect(rotateBy(270, 1)).toBe(0);
    expect(rotateBy(0, -1)).toBe(270);
    expect(rotateBy(90, -1)).toBe(0);
  });
});

describe('image viewer slideshow index', () => {
  it('wraps forward and backward', () => {
    expect(wrapIndex(2, 1, 3)).toBe(0);
    expect(wrapIndex(0, -1, 3)).toBe(2);
    expect(wrapIndex(4, 1, 24)).toBe(5);
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });

  it('gives the counter as 1 based and clamped', () => {
    expect(counterParts(2, 24)).toEqual({ current: 3, total: 24 });
    expect(counterParts(0, 0)).toEqual({ current: 0, total: 0 });
  });
});

describe('image viewer layer toggles', () => {
  it('toggles a layer without mutating the input', () => {
    const before = ['faces'];
    expect(toggleImageLayer(before, 'ocr')).toEqual(['faces', 'ocr']);
    expect(toggleImageLayer(before, 'faces')).toEqual([]);
    expect(before).toEqual(['faces']);
  });

  it('counts only the layers that are on', () => {
    const layers = [
      { id: 'faces', label: 'Visages', count: 5 },
      { id: 'objects', label: 'Choses', count: 1 },
      { id: 'ocr', label: 'OCR', count: 1 },
    ];
    expect(visibleCount(layers, ['faces', 'ocr'])).toBe(6);
    expect(visibleCount(layers, [])).toBe(0);
  });
});

describe('image viewer detection boxes', () => {
  const layers = [
    { id: 'faces', label: 'Visages', count: 2, boxes: [{ x: 0.1, y: 0.1, w: 0.2, h: 0.2 }] },
    { id: 'ocr', label: 'OCR', count: 1, boxes: [{ x: 0.9, y: 0.9, w: 0.5, h: 0.5 }] },
  ];

  it('returns only the boxes of the layers that are on', () => {
    expect(visibleBoxes(layers, ['faces'])).toEqual([{ x: 0.1, y: 0.1, w: 0.2, h: 0.2 }]);
  });

  it('returns no box when every layer is off', () => {
    expect(visibleBoxes(layers, [])).toEqual([]);
  });

  it('keeps every box inside the picture', () => {
    const [box] = visibleBoxes(layers, ['ocr']);
    expect(box?.x).toBeCloseTo(0.9);
    expect(box?.y).toBeCloseTo(0.9);
    expect(box?.w).toBeCloseTo(0.1);
    expect(box?.h).toBeCloseTo(0.1);
  });
});

describe('image viewer box placement', () => {
  it('maps a box to percentages of the picture', () => {
    expect(boxPercent({ x: 0.25, y: 0.5, w: 0.1, h: 0.2 })).toEqual({
      left: '25%',
      top: '50%',
      width: '10%',
      height: '20%',
    });
  });
});
