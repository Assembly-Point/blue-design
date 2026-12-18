import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { ImageViewer } from './ImageViewer';
import type { ImageLayer } from './image-view-model';

const images = [{ src: '/a.jpg', alt: 'Photo A' }];
const layers: ImageLayer[] = [
  {
    id: 'faces',
    label: 'Visages',
    count: 2,
    boxes: [
      { x: 0.1, y: 0.1, w: 0.2, h: 0.2 },
      { x: 0.5, y: 0.5, w: 0.1, h: 0.1 },
    ],
  },
  { id: 'ocr', label: 'OCR', count: 1, boxes: [{ x: 0.7, y: 0.1, w: 0.1, h: 0.1 }] },
];

function Harness() {
  const [enabled, setEnabled] = useState<string[]>([]);
  return (
    <ImageViewer
      images={images}
      index={0}
      onIndexChange={() => {}}
      layers={layers}
      enabledLayers={enabled}
      onEnabledLayersChange={setEnabled}
    />
  );
}

const boxCount = (container: HTMLElement) => container.querySelectorAll('.border-acc').length;

describe('ImageViewer detection boxes', () => {
  it('draws no box while every layer is off', () => {
    const { container } = render(<Harness />);
    expect(boxCount(container)).toBe(0);
  });

  it('draws the boxes of a layer when its checkbox is ticked, and removes them when unticked', async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    const faces = screen.getByRole('checkbox', { name: /Visages/ });

    await user.click(faces);
    expect(boxCount(container)).toBe(2);
    expect((faces as HTMLInputElement).checked).toBe(true);

    await user.click(screen.getByRole('checkbox', { name: /OCR/ }));
    expect(boxCount(container)).toBe(3);

    await user.click(faces);
    expect(boxCount(container)).toBe(1);
  });
});
