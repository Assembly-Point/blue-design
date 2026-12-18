/**
 * ripple.ts: the press feedback that makes a button look alive.
 *
 * Where it lives: packages/ui. Button.tsx calls ripple() on every press. The sparkle burst
 * is used by Spinner and other magic surfaces when they want a little extra sparkle.
 *
 * What it gives you: ripple(host, x, y) draws press feedback from the pointer, clipped to the host
 * element. The skin picks the look through the --ap-ripple token: "wave" (Glass and Retro bevel, the
 * Aero skins) is glowing rings that bounce off the edges; "soft" (every other skin) is one calm fade.
 * With no coordinates it starts from the centre, for keyboard presses. sparkleBurst(x, y, count) sends sparkles
 * from a screen point through the shared particle layer (particleApi.ts).
 *
 * Worth knowing: when the person prefers reduced motion, ripple() returns at once and draws
 * nothing, so the feedback never fights the OS setting.
 */
import { particles } from './particleApi';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export type RippleStyle = 'wave' | 'soft';

/** The press feedback the current skin asks for (the --ap-ripple token); anything unknown is calm. */
export function rippleStyle(host: HTMLElement): RippleStyle {
  return getComputedStyle(host).getPropertyValue('--ap-ripple').trim() === 'wave' ? 'wave' : 'soft';
}

/**
 * Press feedback from the pointer, in the look of the current skin.
 * "wave" (Aero skins): glowing rings that bounce off the edges of `host`, a second wave trailing the first.
 * "soft" (every other skin): one calm circle that fades out, with no bounce.
 * The bounce is the image method: each edge reflects the ring's centre, and the host clips the result,
 * so the wave seems to reflect. Pass no coordinates for a keyboard press (centre).
 */
export function ripple(host: HTMLElement, clientX?: number, clientY?: number): void {
  if (reduced()) return;
  const style = rippleStyle(host);
  const b = host.getBoundingClientRect();
  const { width: w, height: h } = b;
  const x = clientX === undefined ? w / 2 : clientX - b.left;
  const y = clientY === undefined ? h / 2 : clientY - b.top;

  const layer = document.createElement('span');
  layer.className = 'blue-design-ripple-layer';
  layer.dataset.ripple = style;
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);

  const animations =
    style === 'wave' ? waveRings(layer, w, h, x, y) : [softCircle(layer, w, h, x, y)];
  void Promise.all(animations).then(
    () => layer.remove(),
    () => layer.remove(),
  );
}

function makeRing(layer: HTMLElement, radius: number, cx: number, cy: number): HTMLElement {
  const ring = document.createElement('span');
  ring.className = 'blue-design-ring';
  Object.assign(ring.style, {
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    left: `${cx - radius}px`,
    top: `${cy - radius}px`,
  });
  layer.append(ring);
  return ring;
}

/** One filled circle that grows to the farthest corner and fades. */
function softCircle(layer: HTMLElement, w: number, h: number, x: number, y: number) {
  const radius = Math.max(
    Math.hypot(x, y),
    Math.hypot(w - x, y),
    Math.hypot(x, h - y),
    Math.hypot(w - x, h - y),
  );
  return makeRing(layer, radius, x, y).animate(
    [
      { transform: 'scale(0)', opacity: 0.22 },
      { transform: 'scale(1)', opacity: 0 },
    ],
    { duration: 520, easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)' },
  ).finished;
}

/** A leading wave plus a fainter one 150 ms behind, each reflected off the four edges. */
function waveRings(layer: HTMLElement, w: number, h: number, x: number, y: number) {
  const radius = Math.hypot(w, h) * 1.15;
  const duration = Math.max(750, radius / 0.22);
  const centres: [number, number, number][] = [
    [x, y, 0.9],
    [-x, y, 0.5],
    [2 * w - x, y, 0.5],
    [x, -y, 0.5],
    [x, 2 * h - y, 0.5],
  ];
  const waves: [number, number][] = [
    [0, 1],
    [150, 0.55],
  ];
  return waves.flatMap(([delay, strength]) =>
    centres.map(
      ([cx, cy, opacity]) =>
        makeRing(layer, radius, cx, cy).animate(
          [
            { transform: 'scale(0)', opacity: opacity * strength },
            { transform: 'scale(0.7)', opacity: opacity * strength * 0.75, offset: 0.6 },
            { transform: 'scale(1)', opacity: 0 },
          ],
          { duration, delay, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)' },
        ).finished,
    ),
  );
}

/** A burst of pearl stars from a screen point (for a success or a delight moment). */
export function sparkleBurst(clientX: number, clientY: number, count = 14): void {
  particles.burst('sparkle', clientX, clientY, count / 14);
}
