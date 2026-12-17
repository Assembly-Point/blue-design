const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PEARL = ['#ff9ad5', '#ffd29a', '#fff59a', '#9affc8', '#9ad5ff', '#c59aff'];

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
  layer.className = 'apds-ripple-layer';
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
    ring.className = 'apds-ring';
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
  if (reduced()) return;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('span');
    star.className = 'apds-spark';
    const size = 7 + Math.random() * 9;
    Object.assign(star.style, {
      position: 'fixed',
      zIndex: '9999',
      width: `${size}px`,
      height: `${size}px`,
      left: `${clientX - size / 2}px`,
      top: `${clientY - size / 2}px`,
      background: `linear-gradient(135deg, #fff, ${PEARL[i % PEARL.length]})`,
    });
    document.body.append(star);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 36 + Math.random() * 44;
    star
      .animate(
        [
          { transform: 'translate(0,0) scale(0.2) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) scale(1) rotate(120deg)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(${Math.cos(angle) * dist * 1.25}px,${Math.sin(angle) * dist * 1.25 + 14}px) scale(0) rotate(240deg)`,
            opacity: 0,
          },
        ],
        { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
      )
      .finished.then(
        () => star.remove(),
        () => star.remove(),
      );
  }
}
