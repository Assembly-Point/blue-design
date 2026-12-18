/**
 * LightboxDemo.tsx: the harvest album, photos as selectable cards; Enter or a double click opens one in the Lightbox.
 *
 * Where it lives: apps/site/src/demo, route /app/photos.
 * What it does: eight blueberry illustrations (farmPhotos.ts) as CardGrid cards with a thumbnail, a number badge
 * and a type facet. Click, shift and ctrl select several photos; the result bar clears the selection, and Escape
 * clears it too. The open photo opens in the Lightbox popup: zoom, pan and keys work as on any photo.
 * Gotcha: the Lightbox shows one image at a time; the open photo is remembered by id so closing and opening
 * another one never shows the wrong picture. The caption column is the card title and has `facet: false`,
 * so it gets no picker; the type column does.
 */
import { CardGrid, type Column } from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { Lightbox } from '@blue-design/ui';
import { useMemo, useState } from 'react';
import { L, type Text } from '../farm/domain';
import { Ds } from '../farm/xray';
import { type FarmPhoto, PHOTOS, photoUrl } from './farmPhotos';
import { usePlayMediaT } from './playMedia.i18n';

const KIND: Record<string, Text> = {
  berries: { fr: 'Plant', en: 'Plant' },
  bush: { fr: 'Plant', en: 'Plant' },
  leaf: { fr: 'Plant', en: 'Plant' },
  field: { fr: 'Ferme', en: 'Farm' },
  bee: { fr: 'Ferme', en: 'Farm' },
  crate: { fr: 'Récolte', en: 'Harvest' },
  pie: { fr: 'Produit', en: 'Product' },
  biscuit: { fr: 'Produit', en: 'Product' },
};

interface AlbumRow {
  photo: FarmPhoto;
  caption: string;
  kind: string;
  n: number;
}

/** A grid of harvest photos as cards, to check selection, filters, badges and the lightbox. */
export function LightboxDemo() {
  const t = usePlayMediaT();
  const { locale } = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = PHOTOS.find((p) => p.id === openId);
  const rows = useMemo<AlbumRow[]>(
    () =>
      PHOTOS.map((photo, i) => ({
        photo,
        caption: L(photo.caption, locale),
        kind: L(KIND[photo.id] ?? photo.caption, locale),
        n: i + 1,
      })),
    [locale],
  );
  const columns = useMemo<Column<AlbumRow>[]>(
    () => [
      {
        id: 'caption',
        header: t('Play.Album.Col.Photo'),
        accessor: (r) => r.caption,
        facet: false,
      },
      { id: 'kind', header: t('Play.Album.Col.Kind'), accessor: (r) => r.kind },
    ],
    [t],
  );
  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="m-0 text-3xl font-bold">{t('Play.Album.Title')}</h1>
        <span className="text-sm text-mute">{t('Play.Album.Count', { n: PHOTOS.length })}</span>
      </div>
      <Ds name="CardGrid">
        <CardGrid<AlbumRow>
          id="photos"
          rows={rows}
          columns={columns}
          rowId={(r) => r.photo.id}
          selectable
          onOpen={(r) => setOpenId(r.photo.id)}
          media={(r) => (
            <img
              src={photoUrl(r.photo.file)}
              alt={L(r.photo.alt, locale)}
              loading="lazy"
              className="size-full object-cover"
            />
          )}
          badge={(r) => `#${r.n}`}
        />
      </Ds>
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
