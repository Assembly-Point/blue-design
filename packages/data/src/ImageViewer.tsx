/**
 * ImageViewer.tsx: one image at a time with a floating toolbar and detection layer toggles.
 *
 * Where it lives: packages/data, next to the other views. It is its own shell rather than an
 * extension of Lightbox (packages/ui), because Lightbox keeps its zoom inside and has no toolbar slot.
 *
 * What it gives you: previous and next (buttons, arrow keys), a counter "3 of 24", zoom in, zoom out,
 * fit, actual size (buttons and + - 0 1 keys), rotate (R, Shift+R), an info toggle (I), a slideshow
 * play and pause (Space), and download. Every button has an icon and an aria-label, and its tooltip
 * names the key. Layers (faces, objects, text) are checkboxes with a count; the parent owns them.
 *
 * Worth knowing: the state is controlled for the image index and the layers, so an app can keep them
 * in the URL. Zoom, rotation, info and slideshow are local. Pure rules live in image-view-model.ts.
 */

import { Button } from '@blue-design/ui';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { type KeyboardEvent, useEffect, useState } from 'react';
import { useDataT } from './catalog';
import {
  actualSizeZoom,
  boxPercent,
  counterParts,
  FIT_STATE,
  type ImageLayer,
  type ImageViewState,
  rotateBy,
  toggleImageLayer,
  visibleBoxes,
  wrapIndex,
  zoomStep,
} from './image-view-model';

export interface ViewerImage {
  src: string;
  alt: string;
}

export interface ImageViewerProps {
  images: readonly ViewerImage[];
  /** Index of the image on screen (controlled). */
  index: number;
  onIndexChange: (index: number) => void;
  /** Detection layers shown as checkboxes under the image. */
  layers?: readonly ImageLayer[];
  /** Ids of the layers that are on (controlled). */
  enabledLayers?: readonly string[];
  onEnabledLayersChange?: (enabled: string[]) => void;
  /** Milliseconds per image while the slideshow plays. */
  slideshowMs?: number;
  /** Accessible name for the viewer region. */
  label?: string;
}

const SLIDESHOW_MS = 3000;

export function ImageViewer({
  images,
  index,
  onIndexChange,
  layers = [],
  enabledLayers = [],
  onEnabledLayersChange,
  slideshowMs = SLIDESHOW_MS,
  label,
}: ImageViewerProps) {
  const t = useDataT();
  const total = images.length;
  const current = images[index];
  const [view, setView] = useState<ImageViewState>(FIT_STATE);
  const [fittedWidth, setFittedWidth] = useState(0);
  const [naturalWidth, setNaturalWidth] = useState(0);
  const [ratio, setRatio] = useState(4 / 3);
  const [showInfo, setShowInfo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const boxes = visibleBoxes(layers, enabledLayers);

  // A new image starts fitted and unrotated, like every photo viewer (state kept per index).
  const [viewFor, setViewFor] = useState(index);
  if (viewFor !== index) {
    setViewFor(index);
    setView(FIT_STATE);
    setNaturalWidth(0);
  }

  // Slideshow: advance on a timer, and stop when there is nothing to advance to.
  useEffect(() => {
    if (!playing || total < 2) return;
    const timer = window.setInterval(() => onIndexChange(wrapIndex(index, 1, total)), slideshowMs);
    return () => window.clearInterval(timer);
  }, [playing, index, total, slideshowMs, onIndexChange]);

  const step = (direction: 1 | -1) => {
    if (total > 0) onIndexChange(wrapIndex(index, direction, total));
  };
  const zoom = (direction: 'in' | 'out') =>
    setView((v) => ({ ...v, zoom: zoomStep(v.zoom, direction) }));
  const actual = () => {
    const z = actualSizeZoom(naturalWidth, fittedWidth);
    if (z !== null) setView((v) => ({ ...v, zoom: z }));
  };
  const fit = () => setView((v) => ({ ...v, zoom: 1 }));
  const rotate = (turn: 1 | -1) => setView((v) => ({ ...v, rotation: rotateBy(v.rotation, turn) }));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      '+': () => zoom('in'),
      '=': () => zoom('in'),
      '-': () => zoom('out'),
      '0': fit,
      '1': actual,
      r: () => rotate(1),
      R: () => rotate(-1),
      i: () => setShowInfo((s) => !s),
      I: () => setShowInfo((s) => !s),
      ' ': () => setPlaying((p) => !p),
    };
    const run = keys[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  };

  const download = () => {
    if (!current) return;
    const link = document.createElement('a');
    link.href = current.src;
    link.download = current.alt || 'image';
    link.click();
  };

  const counter = counterParts(index, total);
  const percent = Math.round(view.zoom * 100);

  return (
    <div
      role="region"
      aria-label={label ?? t('Data.Viewer.Label')}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the region is focusable so its keyboard shortcuts work
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="flex w-full flex-col gap-3 rounded-blue-design bg-panel p-3"
    >
      <div
        role="toolbar"
        aria-label={t('Data.Viewer.Toolbar.Label')}
        className="flex flex-wrap items-center gap-2 [&>*]:shrink-0 [&>button]:min-h-11 [&>button]:min-w-11"
      >
        <Button
          variant="ghost"
          icon={<ChevronLeft className="size-6" />}
          aria-label={t('Data.Viewer.Previous.Action')}
          title={`${t('Data.Viewer.Previous.Action')} (←)`}
          disabled={total < 2}
          onClick={() => step(-1)}
        />
        <span
          className="min-w-[4.5rem] text-center text-sm tabular-nums text-mute"
          aria-live="polite"
        >
          {t('Data.Viewer.Counter.Label', { current: counter.current, total: counter.total })}
        </span>
        <Button
          variant="ghost"
          icon={<ChevronRight className="size-6" />}
          aria-label={t('Data.Viewer.Next.Action')}
          title={`${t('Data.Viewer.Next.Action')} (→)`}
          disabled={total < 2}
          onClick={() => step(1)}
        />
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Button
          variant="ghost"
          icon={<ZoomOut className="size-6" />}
          aria-label={t('Data.Viewer.ZoomOut.Action')}
          title={`${t('Data.Viewer.ZoomOut.Action')} (-)`}
          onClick={() => zoom('out')}
        />
        <Button
          variant="ghost"
          icon={<Maximize2 className="size-6" />}
          aria-label={t('Data.Viewer.Fit.Action')}
          title={`${t('Data.Viewer.Fit.Action')} (0)`}
          onClick={fit}
        />
        <Button
          variant="ghost"
          icon={<span className="text-sm font-semibold">1:1</span>}
          aria-label={`${t('Data.Viewer.Actual.Action')}, 1:1`}
          title={`${t('Data.Viewer.Actual.Action')} (1)`}
          onClick={actual}
        />
        <Button
          variant="ghost"
          icon={<ZoomIn className="size-6" />}
          aria-label={t('Data.Viewer.ZoomIn.Action')}
          title={`${t('Data.Viewer.ZoomIn.Action')} (+)`}
          onClick={() => zoom('in')}
        />
        <span className="text-sm tabular-nums text-mute">
          {t('Data.Viewer.Level.Label', { percent })}
        </span>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-6" />}
          aria-label={t('Data.Viewer.RotateLeft.Action')}
          title={`${t('Data.Viewer.RotateLeft.Action')} (Maj+R)`}
          onClick={() => rotate(-1)}
        />
        <Button
          variant="ghost"
          icon={<RotateCw className="size-6" />}
          aria-label={t('Data.Viewer.RotateRight.Action')}
          title={`${t('Data.Viewer.RotateRight.Action')} (R)`}
          onClick={() => rotate(1)}
        />
        <Button
          variant="ghost"
          pearl={showInfo}
          aria-pressed={showInfo}
          icon={<Info className="size-6" />}
          aria-label={t('Data.Viewer.Info.Action')}
          title={`${t('Data.Viewer.Info.Action')} (I)`}
          onClick={() => setShowInfo((s) => !s)}
        />
        <Button
          variant="ghost"
          pearl={playing}
          aria-pressed={playing}
          icon={playing ? <Pause className="size-6" /> : <Play className="size-6" />}
          aria-label={playing ? t('Data.Viewer.Pause.Action') : t('Data.Viewer.Play.Action')}
          title={`${playing ? t('Data.Viewer.Pause.Action') : t('Data.Viewer.Play.Action')} (Espace)`}
          disabled={total < 2}
          onClick={() => setPlaying((p) => !p)}
        />
        <Button
          variant="ghost"
          icon={<Download className="size-6" />}
          aria-label={t('Data.Viewer.Download.Action')}
          title={t('Data.Viewer.Download.Action')}
          disabled={!current}
          onClick={download}
        />
      </div>

      <div className="relative flex h-[min(55vh,40rem)] w-full items-center justify-center overflow-hidden rounded-blue-design bg-bg">
        {current ? (
          <div
            className="relative max-w-full transition-transform"
            style={{
              // Wrapper = picture box: width from the aspect ratio, so the boxes line up at any width.
              width: `min(100%, calc(min(55vh, 40rem) * ${ratio}))`,
              aspectRatio: `${ratio}`,
              transform: `rotate(${view.rotation}deg) scale(${view.zoom})`,
            }}
          >
            <img
              src={current.src}
              alt={current.alt}
              draggable={false}
              onLoad={(e) => {
                const { naturalWidth: nw, naturalHeight: nh, clientWidth } = e.currentTarget;
                setNaturalWidth(nw);
                setFittedWidth(clientWidth);
                // Viewbox-only SVGs report no natural size: keep the 4:3 default.
                if (nw > 0 && nh > 0) setRatio(nw / nh);
              }}
              className="absolute inset-0 size-full"
            />
            {boxes.map((box) => (
              <span
                key={`${box.x},${box.y},${box.w},${box.h}`}
                aria-hidden="true"
                className="pointer-events-none absolute border-2 border-acc"
                style={boxPercent(box)}
              />
            ))}
          </div>
        ) : (
          <p className="m-0 text-sm text-mute">{t('Data.Viewer.Empty')}</p>
        )}
        {showInfo && current ? (
          <p className="absolute bottom-2 left-2 m-0 max-w-[80%] rounded-blue-design bg-panel px-3 py-2 text-sm">
            {current.alt}
          </p>
        ) : null}
      </div>

      {layers.length > 0 ? (
        <fieldset className="m-0 flex flex-wrap items-center gap-4 border-0 p-0 text-sm">
          <legend className="sr-only">{t('Data.Viewer.Layers.Label')}</legend>
          {layers.map((layer) => (
            <label key={layer.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={enabledLayers.includes(layer.id)}
                onChange={() => onEnabledLayersChange?.(toggleImageLayer(enabledLayers, layer.id))}
              />
              <span>{layer.label}</span>
              <span className="tabular-nums text-mute">({layer.count})</span>
            </label>
          ))}
        </fieldset>
      ) : null}
    </div>
  );
}
