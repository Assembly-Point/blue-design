/**
 * ImageViewerDemo.tsx: the harvest viewer, the full ImageViewer on the eight farm photos.
 *
 * Where it lives: apps/site/src/demo, route /demo/image-viewer.
 * What it does: next and previous, slideshow, zoom, rotate and three detection layers (berries spotted,
 * bees, suspect spots) on the harvest album. A caption under the viewer names the photo on screen.
 * Gotcha: the counts on the layers are demo numbers for the whole album, not detections per photo.
 */

import { ImageViewer, type ViewerImage } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { useState } from 'react';
import { L } from '../farm/domain';
import { Ds } from '../farm/xray';
import { PHOTOS, photoUrl } from './farmPhotos';
import { type DemoBox, type DemoLayerId, PHOTO_BOXES } from './imageViewerBoxes';
import { usePlayMediaT } from './playMedia.i18n';

/** The boxes of one layer on one photo: each photo carries only the objects it really shows. */
function boxesOn(photoId: string | undefined, layer: DemoLayerId): DemoBox[] {
  return (photoId && PHOTO_BOXES[photoId]?.[layer]) || [];
}

/** Viewer with the eight harvest photos and three detection layers, to check the toolbar and the toggles. */
export function ImageViewerDemo() {
  const t = usePlayMediaT();
  const { locale } = useLocale();
  const [index, setIndex] = useState(0);
  const [enabled, setEnabled] = useState<string[]>(['berries']);
  const current = PHOTOS[index];
  const images: ViewerImage[] = PHOTOS.map((p) => ({
    src: photoUrl(p.file),
    alt: L(p.alt, locale),
  }));
  return (
    <div className="flex w-full max-w-5xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Play.Viewer.Title')}</h1>
      <Ds name="ImageViewer">
        <ImageViewer
          label={t('Play.Viewer.Label')}
          images={images}
          index={index}
          onIndexChange={setIndex}
          enabledLayers={enabled}
          onEnabledLayersChange={setEnabled}
          layers={[
            {
              id: 'berries',
              label: t('Play.Viewer.Layer.Berries'),
              count: 112,
              boxes: boxesOn(current?.id, 'berries'),
            },
            {
              id: 'bees',
              label: t('Play.Viewer.Layer.Bees'),
              count: 2,
              boxes: boxesOn(current?.id, 'bees'),
            },
            {
              id: 'spots',
              label: t('Play.Viewer.Layer.Spots'),
              count: 6,
              boxes: boxesOn(current?.id, 'spots'),
            },
          ]}
        />
      </Ds>
      {current && <p className="m-0 text-sm text-mute">{L(current.caption, locale)}</p>}
    </div>
  );
}
