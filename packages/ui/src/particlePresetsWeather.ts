import type { ParticleEngine } from './particleEngine';
import type { PresetDef } from './particlePresets';

/** Nature and weather presets. Types only from particlePresets (it spreads this record, so no runtime import back). */

export type WeatherPreset = 'rain' | 'shootingStars' | 'aurora' | 'dust' | 'lightning';

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;
const n = (count: number, k: number) => Math.max(1, Math.round(count * k));

const RAIN = 'rgba(170,205,255,0.75)';

function splash(e: ParticleEngine, x: number, y: number) {
  e.add({
    x,
    y,
    life: 0.4,
    size: 3,
    endSize: 5,
    shape: 'ring',
    color: 'rgba(170,205,255,0.8)',
  });
  for (let i = 0; i < 3; i++) {
    e.add({
      x,
      y,
      vx: rand(-60, 60),
      vy: rand(-130, -50),
      gy: 600,
      life: rand(0.2, 0.4),
      size: 1.6,
      shape: 'circle',
      color: RAIN,
    });
  }
}

function drop(e: ParticleEngine, x: number, y0: number, landY: number, vx: number, vy: number) {
  e.add({
    x,
    y: y0,
    vx,
    vy,
    life: Math.max(0.05, (landY - y0) / vy),
    size: rand(2.4, 4),
    shape: 'streak',
    color: RAIN,
    onDeath: (p, eng) => splash(eng, p.x, p.y),
  });
}

/** Jagged bolt of short-lived dots, with the odd branch. */
function bolt(e: ParticleEngine, x0: number, y0: number, x1: number, y1: number, depth = 0) {
  let x = x0;
  let y = y0;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(3, Math.round(len / 26));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const nx = x0 + (x1 - x0) * t + (i === steps ? 0 : rand(-22, 22) / (depth + 1));
    const ny = y0 + (y1 - y0) * t + rand(-6, 6);
    const dist = Math.hypot(nx - x, ny - y);
    const dots = Math.max(2, Math.round(dist / 2.2));
    for (let d = 0; d < dots; d++) {
      const f = d / dots;
      const px = x + (nx - x) * f;
      const py = y + (ny - y) * f;
      e.add({
        x: px,
        y: py,
        life: rand(0.28, 0.4),
        size: depth ? 2 : 3.4,
        endSize: 0.4,
        shape: 'circle',
        color: '#f2f6ff',
      });
      if (d === 0 && i % 2 === 0) {
        e.add({
          x: px,
          y: py,
          life: 0.35,
          size: depth ? 18 : 34,
          shape: 'glow',
          color: 'rgba(130,160,255,0.55)',
        });
      }
    }
    if (depth < 1 && i > 1 && i < steps - 1 && Math.random() < 0.14) {
      bolt(e, nx, ny, nx + rand(-90, 90), ny + rand(60, 150), depth + 1);
    }
    x = nx;
    y = ny;
  }
}

function strike(e: ParticleEngine, x: number, groundY: number) {
  bolt(e, x, -10, x + rand(-80, 80), groundY);
  e.add({
    x,
    y: groundY * 0.4,
    life: 0.45,
    size: Math.max(e.w, e.h) * 0.9,
    shape: 'glow',
    color: 'rgba(190,210,255,0.28)',
  });
  e.add({ x, y: groundY, life: 0.4, size: 90, shape: 'glow', color: 'rgba(210,225,255,0.8)' });
}

const TAIL = [1, 0.6, 0.38, 0.22, 0.1];

function shootingStar(e: ParticleEngine, x: number, y: number) {
  const dir = rand(0.35, 0.6);
  const sp = rand(1100, 1500);
  const vx = Math.cos(dir) * sp;
  const vy = Math.sin(dir) * sp;
  const life = rand(0.7, 1.1);
  // Streak length is 0.05 s of velocity: stack fading segments behind the head for a long tail.
  const seg = sp * 0.05;
  TAIL.forEach((a, i) => {
    e.add({
      x: x - Math.cos(dir) * seg * i * 0.85,
      y: y - Math.sin(dir) * seg * i * 0.85,
      vx,
      vy,
      life,
      size: 3.4 - i * 0.5,
      shape: 'streak',
      color: `rgba(235,242,255,${a})`,
    });
  });
  e.add({ x, y, vx, vy, life, size: 18, shape: 'glow', color: 'rgba(200,220,255,0.7)' });
}

const AURORA = [
  'rgba(61,255,160,0.6)',
  'rgba(61,255,160,0.5)',
  'rgba(45,224,208,0.5)',
  'rgba(167,123,255,0.45)',
];

function mote(e: ParticleEngine, x: number, y: number, vx: number, vy: number, life: number) {
  e.add({
    x,
    y,
    vx,
    vy,
    life,
    size: rand(4, 11),
    sway: rand(6, 16),
    swayF: rand(0.5, 1.4),
    shape: 'glow',
    color: pick(['rgba(255,214,64,0.9)', 'rgba(250,232,110,0.85)', 'rgba(255,196,60,0.8)']),
  });
}

export const WEATHER_PRESETS: Record<WeatherPreset, PresetDef> = {
  rain: {
    label: 'Rain',
    use: 'A soaking rain over the rows: irrigation can wait.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(26, k); i++) {
        const drop0 = rand(110, 240);
        drop(e, x + rand(-70, 70) - drop0 * 0.26, y - drop0, y + rand(-6, 10), 260, 1000);
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 800,
      warm: 1,
      spawn: (e, w, h) => {
        const vy = rand(700, 1000);
        drop(e, rand(-300, w), -20, rand(h * 0.55, h), vy * 0.26, vy);
      },
    },
  },
  shootingStars: {
    label: 'Perseids',
    use: 'Shooting stars over the field on a clear August night.',
    burst(e, x, y, k) {
      shootingStar(e, x - 90, y - 50);
      for (let i = 0; i < n(7, k); i++) {
        e.add({
          x: x + rand(-60, 60),
          y: y + rand(-40, 40),
          life: rand(0.8, 1.6),
          size: rand(5, 11),
          vr: rand(-2, 2),
          shape: 'star',
          color: '#f4f7ff',
        });
      }
    },
    ambient: {
      rate: (w, h) => 2 + (w * h) / 40000,
      warm: 2,
      spawn: (e, w, h) => {
        if (Math.random() < 0.1) shootingStar(e, rand(-50, w * 0.7), rand(-20, h * 0.4));
        else {
          e.add({
            x: rand(0, w),
            y: rand(0, h),
            life: rand(2, 4.5),
            size: rand(6, 14),
            rot: rand(0, 3),
            vr: rand(-0.4, 0.4),
            shape: 'star',
            color: pick(['#f4f7ff', '#cfe0ff', '#fff3c9']),
          });
        }
      },
    },
  },
  aurora: {
    label: 'Northern lights',
    use: 'Aurora over Lac-Saint-Jean, a quiet night in the rows.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(10, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(20, 90);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 20,
          drag: 0.8,
          life: rand(1.6, 2.6),
          size: rand(30, 70),
          endSize: 1.8,
          shape: 'glow',
          color: pick(AURORA),
        });
      }
      for (let i = 0; i < n(8, k); i++) {
        e.add({
          x: x + rand(-40, 40),
          y: y + rand(-40, 20),
          vy: rand(-40, -10),
          life: rand(1, 2),
          size: rand(6, 12),
          vr: rand(-2, 2),
          shape: 'star',
          color: '#d9fff0',
        });
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 90000,
      warm: 8,
      spawn: (e, w, h) => {
        e.add({
          x: rand(-0.1 * w, 1.1 * w),
          y: rand(h * 0.05, h * 0.55),
          vx: rand(-14, 14),
          vy: rand(-4, 4),
          life: rand(6, 11),
          size: rand(90, 190),
          sway: rand(20, 40),
          swayF: rand(0.3, 0.7),
          shape: 'glow',
          color: pick(AURORA),
        });
      },
    },
  },
  dust: {
    label: 'Pollen',
    use: 'Golden pollen drifting on a warm day, the bees are out.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(18, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(20, 110);
        mote(e, x, y, Math.cos(a) * v, Math.sin(a) * v - 10, rand(2, 3.4));
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 16000,
      warm: 10,
      spawn: (e, w, h) => mote(e, rand(0, w), rand(0, h), rand(6, 16), rand(-8, 4), rand(6, 12)),
    },
  },
  lightning: {
    label: 'Storm warning',
    use: 'A storm cell on the radar: bring the pickers in.',
    burst(e, x, y) {
      strike(e, x, y);
    },
    ambient: {
      rate: () => 0.28,
      spawn: (e, w, h) => strike(e, rand(w * 0.15, w * 0.85), rand(h * 0.55, h * 0.9)),
    },
  },
};
