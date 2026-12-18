/**
 * ripple.ts: the press feedback that makes a button look alive.
 *
 * Where it lives: packages/ui. Button.tsx calls ripple() on every press. The sparkle burst
 * is used by Spinner and other magic surfaces when they want a little extra sparkle.
 *
 * What it gives you: ripple(host, x, y) draws a ring that grows from the pointer and bounces
 * off the edges of the host element (the ring is clipped to the host). With no coordinates
 * it starts from the centre, for keyboard presses. sparkleBurst(x, y, count) sends sparkles
 * from a screen point through the shared particle layer (particleApi.ts).
 *
 * Worth knowing: when the person prefers reduced motion, ripple() returns at once and draws
 * nothing, so the feedback never fights the OS setting.
 */
import { particles } from './particleApi';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A ring that grows from the pointer and bounces off the edges of `host`.
 * The bounce is the image method: each edge reflects the ring's centre, and the host clips the result,
 * so the wave seems to reflect. Pass no coordinates for a keyboard press (centre).
 */
export function ripple(host: HTMLElement, clientX?: number, clientY?: number): void {
  if (reduced()) return;
  const b = host.getBoundingClientRect();
  const { width: w, height: h } = b;
  const x = clientX === undefined ? w / 2 : clientX - b.left;
  const y = clientY === undefined ? h / 2 : clientY - b.top;
  const radius = Math.hypot(w, h) * 1.15;
  const duration = Math.max(750, radius / 0.22);

  const layer = document.createElement('span');
  layer.className = 'blue-design-ripple-layer';
  layer.setAttribute('aria-hidden', 'true');
  host.append(layer);

  const centres: [number, number, number][] = [
    [x, y, 0.9],
    [-x, y, 0.5],
    [2 * w - x, y, 0.5],
    [x, -y, 0.5],
    [x, 2 * h - y, 0.5],
  ];
  const animations = centres.map(([cx, cy, opacity]) => {
    const ring = document.createElement('span');
    ring.className = 'blue-design-ring';
    Object.assign(ring.style, {
      width: `${radius * 2}px`,
      height: `${radius * 2}px`,
      left: `${cx - radius}px`,
      top: `${cy - radius}px`,
    });
    layer.append(ring);
    return ring.animate(
      [
        { transform: 'scale(0)', opacity },
        { transform: 'scale(0.7)', opacity: opacity * 0.75, offset: 0.6 },
        { transform: 'scale(1)', opacity: 0 },
      ],
      { duration, easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)' },
    ).finished;
  });
  void Promise.all(animations).then(
    () => layer.remove(),
    () => layer.remove(),
  );
}

/** A burst of pearl stars from a screen point (for a success or a delight moment). */
export function sparkleBurst(clientX: number, clientY: number, count = 14): void {
  particles.burst('sparkle', clientX, clientY, count / 14);
}
