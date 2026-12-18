/**
 * LightboxDemo.tsx: the harvest album, a grid of photos where a click opens one in the Lightbox.
 *
 * Where it lives: apps/site/src/demo, route /demo/lightbox.
 * What it does: eight blueberry illustrations (farmPhotos.ts) as thumbnails with captions. A click opens the
 * photo in the Lightbox popup: zoom, pan and keys work as on any photo.
 * Gotcha: the Lightbox shows one image at a time; the open photo is remembered by id so closing and opening
 * another one never shows the wrong picture.
 */
import { useLocale } from '@blue-design/i18n';
import { Lightbox } from '@blue-design/ui';
import { useState } from 'react';
import { L } from '../farm/domain';
import { Ds } from '../farm/xray';
import { PHOTOS, photoUrl } from './farmPhotos';
import { usePlayMediaT } from './playMedia.i18n';

/** A grid of harvest photos that open in the lightbox, to check zoom, pan and keys. */
export function LightboxDemo() {
  const t = usePlayMediaT();
  const { locale } = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = PHOTOS.find((p) => p.id === openId);
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="m-0 text-3xl font-bold">{t('Play.Album.Title')}</h1>
        <span className="text-sm text-mute">{t('Play.Album.Count', { n: PHOTOS.length })}</span>
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4">
        {PHOTOS.map((photo) => (
          <li key={photo.id} className="min-w-0">
            <button
              type="button"
              aria-label={t('Play.Album.Open.Action', { title: L(photo.caption, locale) })}
              onClick={() => setOpenId(photo.id)}
              className="flex w-full flex-col gap-2 whitespace-normal break-words rounded-blue-design border border-line bg-transparent p-2 text-left hover:bg-fg/10"
            >
              <img
                src={photoUrl(photo.file)}
                alt={L(photo.alt, locale)}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-blue-design-sm object-cover"
              />
              <span className="text-xs text-mute">{L(photo.caption, locale)}</span>
            </button>
          </li>
        ))}
      </ul>
      <Ds name="Lightbox">
        <Lightbox
          open={open !== undefined}
          onClose={() => setOpenId(null)}
          src={open ? photoUrl(open.file) : ''}
          alt={open ? L(open.alt, locale) : ''}
          title={open ? L(open.caption, locale) : t('Play.Album.Title')}
        />
      </Ds>
    </div>
  );
}
