import { Webcam } from '@blue-design/ui';
import { useState } from 'react';
import { useSiteT } from '../i18n';

/** The webcam input component with a strip of the photos taken so far. */
export function CameraDemo() {
  const t = useSiteT();
  const [photos, setPhotos] = useState<string[]>([]);
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Camera.Title')}</h1>
      <Webcam onSnapshot={(url) => setPhotos((p) => [url, ...p].slice(0, 8))} />
      <section aria-label={t('Site.Demo.Camera.Saved.Title')} className="flex flex-col gap-2">
        <h2 className="m-0 text-sm font-semibold text-mute">{t('Site.Demo.Camera.Saved.Title')}</h2>
        <Webcam savedDeviceId="saved-camera-removed" />
      </section>
      {photos.length > 0 && (
        <section aria-label={t('Site.Demo.Camera.Photos.Title')}>
          <h2 className="m-0 mb-2 text-sm font-semibold text-mute">
            {t('Site.Demo.Camera.Photos.Title')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {photos.map((src) => (
              <img
                key={src.slice(-32)}
                src={src}
                alt=""
                className="h-24 rounded-blue-design-sm border border-line"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
