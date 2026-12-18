/**
 * Webcam.tsx: a camera input with a live preview, a device picker and a snapshot button.
 *
 * Where it lives: packages/ui, for any app that needs the camera (scanning, video calls, a photo for a profile).
 * What it gives you: start and stop, the list of cameras, a mirrored preview (on by default, like a mirror),
 * and a snapshot as a PNG data URL. `onStream` hands the MediaStream to the caller (recording, vision, a call).
 * Gotcha: the camera light goes off when you press stop or when the component unmounts. Opening uses a timeout
 * (see @blue-design/core/media) because a camera held by another app can leave the browser hanging forever.
 * Labels come from the ui catalog (French and English); the stream never leaves the page.
 */
import { listDevices, type MediaDevice, mediaSupported, openStream } from '@blue-design/core/media';
import { Camera, CameraOff, FlipHorizontal2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { cn } from './cn';

async function isListed(id: string): Promise<boolean> {
  return (await listDevices('videoinput')).some((d) => d.deviceId === id);
}

export interface WebcamProps {
  /** Called with the live stream when the camera opens, and with null when it closes. */
  onStream?: (stream: MediaStream | null) => void;
  /** Called with a PNG data URL when the user takes a snapshot. */
  onSnapshot?: (dataUrl: string) => void;
  /** A camera the user chose before (remembered by the app). If it is gone, the default camera is used. */
  savedDeviceId?: string;
  className?: string;
}

export function Webcam({ onStream, onSnapshot, savedDeviceId, className }: WebcamProps) {
  const t = useUiT();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const run = useRef(0);
  const [state, setState] = useState<'idle' | 'starting' | 'live' | 'error'>('idle');
  const [error, setError] = useState('');
  const [devices, setDevices] = useState<MediaDevice[]>([]);
  const [deviceId, setDeviceId] = useState(savedDeviceId ?? '');
  const [savedMissing, setSavedMissing] = useState(false);
  const [mirror, setMirror] = useState(true);

  const stop = useCallback(() => {
    run.current++;
    if (stream.current) for (const tr of stream.current.getTracks()) tr.stop();
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setState('idle');
    onStream?.(null);
  }, [onStream]);

  const start = useCallback(
    async (id = '') => {
      stop();
      const mine = ++run.current;
      setState('starting');
      setError('');
      try {
        // A remembered camera that is no longer connected falls back to the default camera.
        let wanted = id;
        const missing = !!id && id === savedDeviceId && !(await isListed(id));
        if (missing) wanted = '';
        setSavedMissing(missing);
        const s = await openStream({
          video: { ...(wanted ? { deviceId: { exact: wanted } } : {}), width: 1280, height: 720 },
        });
        if (mine !== run.current) {
          for (const tr of s.getTracks()) tr.stop();
          return;
        }
        stream.current = s;
        if (video.current) video.current.srcObject = s;
        setDeviceId(s.getVideoTracks()[0]?.getSettings().deviceId ?? wanted);
        setState('live');
        onStream?.(s);
        setDevices(await listDevices('videoinput'));
      } catch (e) {
        if (mine === run.current) {
          setState('error');
          setError(e instanceof Error ? e.message : String(e));
        }
      }
    },
    [onStream, savedDeviceId, stop],
  );

  useEffect(() => () => stop(), [stop]);

  const snapshot = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const g = c.getContext('2d');
    if (!g) return;
    if (mirror) {
      g.translate(c.width, 0);
      g.scale(-1, 1);
    }
    g.drawImage(v, 0, 0);
    onSnapshot?.(c.toDataURL('image/png'));
  };

  if (!mediaSupported())
    return <p className="m-0 text-sm text-mute">{t('Ui.Webcam.Unsupported.Empty')}</p>;
  const live = state === 'live';

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="relative aspect-video overflow-hidden rounded-blue-design border border-line bg-bg">
        <video
          ref={video}
          autoPlay
          muted
          playsInline
          aria-label={t('Ui.Webcam.Preview.Label')}
          className={cn('size-full object-cover', mirror && '-scale-x-100', !live && 'invisible')}
        />
        {!live && (
          <div className="absolute inset-0 grid place-items-center text-mute">
            <CameraOff className="size-8" aria-hidden />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={live ? 'secondary' : 'primary'}
          icon={live ? <CameraOff className="size-4" /> : <Camera className="size-4" />}
          loading={state === 'starting'}
          onClick={() => (live ? stop() : void start(deviceId))}
        >
          {live ? t('Ui.Webcam.Stop.Action') : t('Ui.Webcam.Start.Action')}
        </Button>
        <Button icon={<Camera className="size-4" />} disabled={!live} onClick={snapshot}>
          {t('Ui.Webcam.Snapshot.Action')}
        </Button>
        <Button
          variant="ghost"
          icon={<FlipHorizontal2 className="size-4" />}
          aria-pressed={mirror}
          aria-label={t('Ui.Webcam.Mirror.Label')}
          onClick={() => setMirror((m) => !m)}
        />
        <select
          aria-label={t('Ui.Webcam.Input.Label')}
          value={savedMissing && savedDeviceId ? savedDeviceId : deviceId}
          disabled={!live || devices.length < 2}
          onChange={(e) => void start(e.target.value)}
          className="min-w-0 max-w-full flex-1 rounded-blue-design-sm border border-line bg-panel px-2 py-1.5 text-sm"
        >
          {!devices.length && <option value="">{t('Ui.Webcam.Default.Label')}</option>}
          {savedMissing && savedDeviceId && (
            <option value={savedDeviceId} disabled>
              {t('Ui.Webcam.Saved.NotFound')}
            </option>
          )}
          {devices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
      </div>
      {savedMissing && <p className="m-0 text-sm text-mute">{t('Ui.Webcam.Saved.Hint')}</p>}
      {state === 'error' && (
        <p role="alert" className="m-0 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
