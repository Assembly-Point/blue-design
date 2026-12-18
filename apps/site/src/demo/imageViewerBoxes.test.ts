import { describe, expect, it } from 'vitest';
import { PHOTOS } from './farmPhotos';
import { type DemoBox, PHOTO_BOXES } from './imageViewerBoxes';

const EPSILON = 1e-9;

function insideImage(box: DemoBox): boolean {
  return (
    box.w > 0 &&
    box.h > 0 &&
    box.x >= -EPSILON &&
    box.y >= -EPSILON &&
    box.x + box.w <= 1 + EPSILON &&
    box.y + box.h <= 1 + EPSILON
  );
}

describe('demo detection boxes', () => {
  it('keeps every box inside the rectangle of its photo', () => {
    const outside = Object.values(PHOTO_BOXES).flatMap((layers) =>
      Object.values(layers).flatMap((boxes) => (boxes ?? []).filter((b) => !insideImage(b))),
    );
    expect(outside).toEqual([]);
  });

  it('only names photos of the album', () => {
    const known = new Set(PHOTOS.map((p) => p.id));
    expect(Object.keys(PHOTO_BOXES).filter((id) => !known.has(id))).toEqual([]);
  });
});
