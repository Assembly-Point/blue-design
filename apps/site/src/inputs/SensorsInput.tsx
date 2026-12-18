/**
 * SensorsInput.tsx: the /demo/inputs/sensors page, the device's tilt and motion.
 *
 * Where it lives: apps/site/src/inputs. Listens to deviceorientation and devicemotion.
 * What it does: shows alpha, beta and gamma (the device's angles) and the acceleration with gravity,
 * with a square that tilts to match the phone. iOS asks for permission first, so the button comes first.
 * Gotcha: laptops usually have no motion sensor, so the page says so instead of waiting forever.
 */
import { Button } from '@blue-design/ui';
import { Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Readout, Stage } from './shared';

interface Reading {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  ax: number | null;
  ay: number | null;
  az: number | null;
}

type PermissionRequest = () => Promise<'granted' | 'denied'>;

const EMPTY: Reading = { alpha: null, beta: null, gamma: null, ax: null, ay: null, az: null };
const fmt = (v: number | null) => (v === null ? '–' : v.toFixed(1));

export function SensorsInput() {
  const t = useInputsT();
  const [reading, setReading] = useState<Reading>(EMPTY);
  const [state, setState] = useState<'idle' | 'live' | 'denied' | 'missing'>('idle');

  const supported = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  const needsPermission =
    typeof (
      window as unknown as { DeviceOrientationEvent?: { requestPermission?: PermissionRequest } }
    ).DeviceOrientationEvent?.requestPermission === 'function';

  useEffect(() => {
    if (state !== 'live') return;
    const orient = (e: DeviceOrientationEvent) =>
      setReading((r) => ({ ...r, alpha: e.alpha, beta: e.beta, gamma: e.gamma }));
    const motion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      setReading((r) => ({ ...r, ax: a?.x ?? null, ay: a?.y ?? null, az: a?.z ?? null }));
    };
    window.addEventListener('deviceorientation', orient);
    window.addEventListener('devicemotion', motion);
    return () => {
      window.removeEventListener('deviceorientation', orient);
      window.removeEventListener('devicemotion', motion);
    };
  }, [state]);

  const allow = async () => {
    const req = (
      window as unknown as { DeviceOrientationEvent: { requestPermission: PermissionRequest } }
    ).DeviceOrientationEvent.requestPermission;
    try {
      const result = await req();
      setState(result === 'granted' ? 'live' : 'denied');
    } catch {
      setState('denied');
    }
  };

  const hasSensors = supported && 'DeviceMotionEvent' in window;
  const tilt = reading.gamma ?? 0;
  const pitch = reading.beta ?? 0;

  return (
    <InputsPage title={t('Inputs.Sensors.Title')} lead={t('Inputs.Sensors.Lead')}>
      {!hasSensors ? (
        <Stage className="text-sm text-mute">{t('Inputs.Sensors.Missing')}</Stage>
      ) : (
        <>
          {state === 'idle' && (
            <div>
              <Button
                variant="primary"
                icon={<Smartphone className="size-4" aria-hidden />}
                onClick={needsPermission ? allow : () => setState('live')}
              >
                {t('Inputs.Sensors.Allow.Action')}
              </Button>
            </div>
          )}
          {state === 'denied' && (
            <p className="m-0 text-sm text-mute">{t('Inputs.Sensors.Denied')}</p>
          )}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout
              label={t('Inputs.Sensors.Orientation')}
              value={`β ${fmt(reading.beta)}°, γ ${fmt(reading.gamma)}°`}
            />
            <Readout
              label={t('Inputs.Sensors.Acceleration')}
              value={`${fmt(reading.ax)}, ${fmt(reading.ay)}, ${fmt(reading.az)}`}
            />
          </div>
          <Stage className="flex h-56 items-center justify-center overflow-hidden">
            {reading.beta === null && state === 'live' ? (
              <p className="m-0 text-sm text-mute">{t('Inputs.Sensors.Waiting')}</p>
            ) : (
              <div
                aria-hidden
                className="size-28 rounded-blue-design border-2 border-accent-solid bg-accent-soft transition-transform duration-100"
                style={{
                  transform: `perspective(400px) rotateX(${Math.max(-60, Math.min(60, pitch - 90)) * -0.5}deg) rotateY(${Math.max(-60, Math.min(60, tilt)) * 0.5}deg)`,
                }}
              />
            )}
          </Stage>
        </>
      )}
    </InputsPage>
  );
}
