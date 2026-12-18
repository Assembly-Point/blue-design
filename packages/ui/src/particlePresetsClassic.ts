import type { ParticleEngine } from './particleEngine';
import type { PresetDef } from './particlePresets';

/** The classic celebration and ambience presets. Types only from particlePresets (it spreads this record). */
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;
const n = (count: number, k: number) => Math.max(1, Math.round(count * k));

const PEARL = ['#ff9ad5', '#ffd29a', '#fff59a', '#9affc8', '#9ad5ff', '#c59aff'];
// A finished harvest rains berries: deep blue, indigo, waxy blue-grey and a few green and red ones still ripening.
const BERRY = [
  '#2c3e8f',
  '#3b4fb0',
  '#27306b',
  '#5a6fc4',
  '#7f8fd0',
  '#8fa3c0',
  '#c2475c',
  '#6fae4f',
];
const BEE = ['#ffcf24', '#f5b800', '#ffe066'];
const EMBER = ['#ff7a1a', '#ffa83d', '#ffd36b', '#ff4d2e'];
const SNOW = ['#a9d4ff', '#d3e9ff', '#8fc0f2'];

function explode(e: ParticleEngine, x: number, y: number, k: number, hue: number, count: number) {
  const ring = Math.random() < 0.4;
  for (let i = 0; i < n(count, k); i++) {
    const a = (i / n(count, k)) * Math.PI * 2 + rand(-0.05, 0.05);
    const v = ring ? rand(230, 250) : rand(60, 300);
    e.add({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      gy: 140,
      drag: 1.8,
      life: rand(1.1, 1.8),
      size: rand(2.5, 4),
      shape: 'streak',
      color: `hsl(${(hue + rand(-18, 18) + 360) % 360} 100% ${rand(58, 72)}%)`,
    });
  }
  e.add({
    x,
    y,
    life: 0.35,
    size: 70 * Math.min(1.5, k),
    color: `hsl(${hue} 100% 80%)`,
    shape: 'glow',
  });
}

function rocket(e: ParticleEngine, x: number, targetY: number, k: number) {
  const hue = rand(0, 360);
  const dist = e.h - targetY;
  const vy = -Math.sqrt(2 * 500 * dist) * 0.92;
  e.add({
    x,
    y: e.h,
    vx: rand(-25, 25),
    vy,
    gy: 500,
    life: Math.abs(vy) / 500,
    size: 3,
    shape: 'streak',
    color: `hsl(${hue} 100% 85%)`,
    onDeath: (p, eng) => explode(eng, p.x, p.y, k, hue, 70),
  });
}

function confettiPiece(e: ParticleEngine, x: number, y: number, vx: number, vy: number) {
  // Mostly berries, with the odd green leaf from the bush.
  const isLeaf = Math.random() < 0.12;
  e.add({
    x,
    y,
    vx,
    vy,
    gy: 650,
    drag: 1.7,
    life: rand(2.4, 3.6),
    size: rand(7, 12),
    shape: isLeaf ? 'leaf' : 'circle',
    flip: true,
    rot: rand(0, 6.28),
    vr: rand(-6, 6),
    sway: rand(10, 40),
    swayF: rand(2, 5),
    color: isLeaf ? '#4f9a4a' : pick(BERRY),
  });
}

/** One bee: a small gold dot with a fast, wide wobble so the swarm reads as buzzing, not drifting. */
function bee(e: ParticleEngine, x: number, y: number, vx: number, vy: number, life: number) {
  e.add({
    x,
    y,
    vx,
    vy,
    drag: 0.6,
    life,
    size: rand(3.5, 5.5),
    sway: rand(22, 48),
    swayF: rand(4, 8),
    shape: 'circle',
    color: pick(BEE),
  });
}

export type ClassicPreset =
  | 'sparkle'
  | 'confetti'
  | 'fireworks'
  | 'snow'
  | 'embers'
  | 'bubbles'
  | 'hearts'
  | 'stardust'
  | 'fireflies'
  | 'bees';

export const CLASSIC_PRESETS: Record<ClassicPreset, PresetDef> = {
  sparkle: {
    label: 'Dew',
    use: 'Morning dew on the berries: a small win, saved, done.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(16, k); i++) {
        const a = (i / n(16, k)) * Math.PI * 2 + rand(0, 0.5);
        const v = rand(70, 210);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          gy: 120,
          drag: 2.4,
          life: rand(0.8, 1.3),
          size: rand(8, 17),
          endSize: 0.1,
          rot: rand(0, 3),
          vr: rand(-5, 5),
          shape: 'star',
          color: pick(PEARL),
        });
      }
    },
  },
  confetti: {
    label: 'Harvest confetti',
    use: 'A finished harvest: blueberries rain down.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(80, k); i++) {
        const a = -Math.PI / 2 + rand(-0.9, 0.9);
        const v = rand(280, 720);
        confettiPiece(e, x, y, Math.cos(a) * v, Math.sin(a) * v);
      }
    },
    ambient: {
      rate: (w) => w / 20,
      warm: 3,
      spawn: (e, w) => confettiPiece(e, rand(0, w), -20, rand(-20, 20), rand(60, 160)),
    },
  },
  fireworks: {
    label: 'Blueberry festival',
    use: 'Fireworks for the festival, a launch, a big moment.',
    burst(e, x, y, k) {
      explode(e, x, y, k, rand(0, 360), 80);
    },
    ambient: {
      rate: () => 1.1,
      spawn: (e, w, h, k) => rocket(e, rand(w * 0.12, w * 0.88), rand(h * 0.12, h * 0.45), k),
    },
  },
  snow: {
    label: 'Frost',
    use: 'Frost on the buds: the 2 degree alert, and a quiet empty state.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(26, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(20, 120);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 30,
          gy: 40,
          drag: 1.5,
          life: rand(1.6, 2.6),
          size: rand(3, 6),
          sway: 20,
          color: pick(SNOW),
        });
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 32000,
      warm: 14,
      spawn: (e, w) => {
        const vy = rand(30, 80);
        e.add({
          x: rand(-20, w + 20),
          y: -10,
          vy,
          life: (e.h + 30) / vy,
          size: rand(2.5, 6),
          sway: rand(8, 26),
          swayF: rand(0.8, 2),
          color: pick(SNOW),
        });
      },
    },
  },
  embers: {
    label: 'Smudge pots',
    use: 'Orchard heaters that keep frost off the flowers.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(30, k); i++) {
        e.add({
          x,
          y,
          vx: rand(-50, 50),
          vy: rand(-160, -50),
          gy: -20,
          drag: 1.6,
          life: rand(1.6, 3),
          size: rand(1.6, 2.8),
          endSize: 0.2,
          sway: 30,
          shape: 'glow',
          color: pick(EMBER),
        });
      }
    },
    ambient: {
      rate: (w) => w / 70,
      warm: 5,
      spawn: (e, w) => {
        const vy = -rand(30, 90);
        e.add({
          x: rand(0, w),
          y: e.h + 10,
          vy,
          gy: -5,
          life: rand(4, 7),
          size: rand(1.4, 2.6),
          endSize: 0.2,
          sway: rand(15, 45),
          swayF: rand(1, 2.5),
          shape: 'glow',
          color: pick(EMBER),
        });
      },
    },
  },
  bubbles: {
    label: 'Sprinkler mist',
    use: 'Irrigation mist over the rows: light, playful, water.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(14, k); i++) {
        e.add({
          x,
          y,
          vx: rand(-60, 60),
          vy: rand(-140, -40),
          gy: -25,
          drag: 0.9,
          life: rand(1.6, 3),
          size: rand(8, 22),
          sway: 25,
          shape: 'bubble',
          color: pick(['#7fc8ff', '#9affc8', '#c59aff']),
        });
      }
    },
    ambient: {
      rate: (w) => w / 150,
      warm: 6,
      spawn: (e, w) => {
        const vy = -rand(25, 70);
        e.add({
          x: rand(0, w),
          y: e.h + 20,
          vy,
          life: (e.h + 60) / -vy,
          size: rand(8, 26),
          sway: rand(10, 30),
          swayF: rand(0.8, 1.8),
          shape: 'bubble',
          color: pick(['#7fc8ff', '#9affc8', '#c59aff']),
        });
      },
    },
  },
  hearts: {
    label: 'Thank you',
    use: 'A kind word from a buyer, a favourite pie.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(14, k); i++) {
        e.add({
          x,
          y,
          vx: rand(-90, 90),
          vy: rand(-240, -90),
          gy: 50,
          drag: 1.4,
          life: rand(1.4, 2.2),
          size: rand(12, 24),
          endSize: 0.6,
          rot: rand(-0.4, 0.4),
          vr: rand(-1, 1),
          sway: 25,
          shape: 'heart',
          color: pick(['#ff5d8f', '#ff8fb3', '#ff3d6e', '#ffb3c9']),
        });
      }
    },
    ambient: {
      rate: (w) => w / 90,
      warm: 6,
      spawn: (e, w) => {
        const vy = -rand(40, 90);
        e.add({
          x: rand(0, w),
          y: e.h + 20,
          vy,
          life: (e.h + 40) / -vy,
          size: rand(12, 26),
          rot: rand(-0.4, 0.4),
          vr: rand(-0.6, 0.6),
          sway: rand(15, 35),
          swayF: rand(1, 2),
          shape: 'heart',
          color: pick(['#ff5d8f', '#ff8fb3', '#ff3d6e', '#ffb3c9']),
        });
      },
    },
  },
  stardust: {
    label: 'Scout trail',
    use: 'A trail that follows the scout through the rows.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(3, k); i++) {
        e.add({
          x: x + rand(-6, 6),
          y: y + rand(-6, 6),
          vx: rand(-30, 30),
          vy: rand(-10, 50),
          gy: 80,
          drag: 1.5,
          life: rand(0.6, 1.1),
          size: rand(6, 13),
          endSize: 0,
          rot: rand(0, 3),
          vr: rand(-4, 4),
          shape: 'star',
          color: pick(PEARL),
        });
      }
    },
  },
  fireflies: {
    label: 'Fireflies',
    use: 'Dusk in the rows: calm, something alive.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(6, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(15, 70);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          drag: 1,
          life: rand(2, 3.5),
          size: rand(2.5, 4),
          sway: 20,
          swayF: 2,
          blink: rand(2, 4),
          shape: 'glow',
          color: '#f3ff7a',
        });
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 260000,
      warm: 4,
      spawn: (e, w, h) => {
        const a = rand(0, 6.28);
        e.add({
          x: rand(0, w),
          y: rand(0, h),
          vx: Math.cos(a) * 12,
          vy: Math.sin(a) * 12,
          life: rand(4, 8),
          size: rand(2, 3.5),
          sway: rand(15, 30),
          swayF: rand(0.6, 1.6),
          blink: rand(2, 4),
          shape: 'glow',
          color: pick(['#f3ff7a', '#b8ff7a']),
        });
      },
    },
  },
  bees: {
    label: 'Bees',
    use: 'A swarm of rented bees pollinating the field.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(14, k); i++) bee(e, x, y, rand(-90, 90), rand(-90, 90), rand(2, 3.4));
    },
    ambient: {
      rate: (w, h) => (w * h) / 60000,
      warm: 8,
      spawn: (e, w, h) => bee(e, rand(0, w), rand(0, h), rand(-30, 30), rand(-20, 20), rand(5, 9)),
    },
  },
};
