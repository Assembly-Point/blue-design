import { ImageViewer, type ViewerImage } from '@blue-design/data';
import { useState } from 'react';
import { useSiteT } from '../i18n';

const PALETTE = ['#16202a', '#24303d', '#1c2b26', '#2b2436', '#2d2a1c', '#1a2433'];
const ACCENTS = ['#7CF2C4', '#F2B872', '#9EC9FF', '#F29EC9'];

/** Sample photos as SVG data URLs: no network, sharp at any zoom, and the same every time. */
function samplePhoto(n: number): ViewerImage {
  const bg = PALETTE[n % PALETTE.length];
  const accent = ACCENTS[n % ACCENTS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><g fill="none" stroke="${accent}" stroke-width="8"><rect x="${120 + (n % 5) * 20}" y="${110 + (n % 4) * 25}" width="260" height="300" rx="18"/><circle cx="560" cy="300" r="${70 + (n % 3) * 15}"/></g><text x="40" y="560" fill="${accent}" font-size="48" font-family="sans-serif">${n + 1}</text></svg>`;
  return {
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    alt: `Photo ${n + 1}`,
  };
}

const PHOTOS = Array.from({ length: 24 }, (_, n) => samplePhoto(n));

/** Viewer with 24 sample photos and three detection layers, to check the toolbar and the toggles. */
export function ImageViewerDemo() {
  const t = useSiteT();
  const [index, setIndex] = useState(2);
  const [enabled, setEnabled] = useState<string[]>(['faces', 'ocr']);
  return (
    <div className="flex w-full max-w-5xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.ImageViewer.Title')}</h1>
      <p className="m-0 text-sm text-mute">{t('Site.Demo.ImageViewer.Intro')}</p>
      <ImageViewer
        images={PHOTOS}
        index={index}
        onIndexChange={setIndex}
        enabledLayers={enabled}
        onEnabledLayersChange={setEnabled}
        layers={[
          { id: 'faces', label: t('Site.Demo.ImageViewer.Layer.Faces'), count: 5 },
          { id: 'objects', label: t('Site.Demo.ImageViewer.Layer.Objects'), count: 1 },
          { id: 'ocr', label: t('Site.Demo.ImageViewer.Layer.Ocr'), count: 1 },
        ]}
      />
    </div>
  );
}
