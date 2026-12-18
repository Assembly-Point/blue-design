import type { PresetDef } from './particlePresets';

export type OccasionPreset = 'balloons' | 'streamers' | 'petals' | 'leaves' | 'spooky';

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;
const n = (count: number, k: number) => Math.max(1, Math.round(count * k));

const BALLOON = ['#ff5d8f', '#ffb13b', '#ffe14d', '#4ddf9a', '#4db8ff', '#a78bff'];
// Blueberry flowers are white bells with a pink blush.
const PETAL = ['#fff4f6', '#ffe3ea', '#ffd0dc', '#ffffff'];
// Blueberry foliage turns crimson in autumn, with a little amber at the edge of the field.
const LEAF = ['#b3202f', '#c93a2b', '#d9531e', '#a63d1b', '#e8892b'];
const GLOW = ['#ff7a1a', '#a35cff', '#7a3dff', '#ff9a3d'];

function riseBalloon(
  e: Parameters<PresetDef['burst']>[0],
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
) {
  e.add({
    x,
    y,
    vx,
    vy,
    gy: -10,
    drag: 0.8,
    life,
    size: rand(16, 26),
    endSize: 1,
    sway: rand(10, 24),
    swayF: rand(0.8, 1.6),
    rot: rand(-0.15, 0.15),
    vr: rand(-0.1, 0.1),
    shape: 'balloon',
    color: pick(BALLOON),
  });
}

function petal(
  e: Parameters<PresetDef['burst']>[0],
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
) {
  e.add({
    x,
    y,
    vx,
    vy,
    gy: 20,
    drag: 1.2,
    life,
    size: rand(9, 15),
    endSize: 0.8,
    rot: rand(0, 6.28),
    vr: rand(-2, 2),
    sway: rand(25, 55),
    swayF: rand(0.8, 1.8),
    flip: true,
    shape: 'petal',
    color: pick(PETAL),
  });
}

function leaf(
  e: Parameters<PresetDef['burst']>[0],
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
) {
  e.add({
    x,
    y,
    vx,
    vy,
    gy: 55,
    drag: 1.4,
    life,
    size: rand(16, 26),
    endSize: 0.9,
    rot: rand(0, 6.28),
    vr: rand(-3, 3),
    sway: rand(30, 70),
    swayF: rand(0.8, 1.6),
    shape: 'leaf',
    color: pick(LEAF),
  });
}

export const OCCASION_PRESETS: Record<OccasionPreset, PresetDef> = {
  balloons: {
    label: 'Market day',
    use: 'Balloons at the farm stand on market day.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(5, k); i++)
        riseBalloon(e, x, y, rand(-70, 70), rand(-260, -120), rand(2.6, 4));
    },
    ambient: {
      rate: (w) => w / 300,
      warm: 6,
      spawn: (e, w) => {
        const vy = -rand(50, 110);
        riseBalloon(e, rand(0, w), e.h + 50, 0, vy, (e.h + 140) / -vy);
      },
    },
  },
  streamers: {
    label: 'Pie contest',
    use: 'Streamers for the pie contest and a warm welcome.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(46, k); i++) {
        const a = -Math.PI / 2 + rand(-0.75, 0.75);
        const v = rand(320, 800);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          gy: 560,
          drag: 2.1,
          life: rand(1.8, 3),
          size: rand(12, 20),
          rot: rand(0, 6.28),
          vr: rand(-7, 7),
          shape: 'ribbon',
          color: pick(['#ff5d8f', '#ffb13b', '#ffe14d', '#4ddf9a', '#4db8ff', '#a78bff']),
        });
      }
      for (let i = 0; i < n(18, k); i++) {
        const a = -Math.PI / 2 + rand(-0.9, 0.9);
        const v = rand(200, 600);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          gy: 600,
          drag: 1.8,
          life: rand(1.6, 2.6),
          size: rand(5, 9),
          shape: 'circle',
          color: pick(['#ffe14d', '#ff5d8f', '#4db8ff']),
        });
      }
    },
  },
  petals: {
    label: 'Blossom',
    use: 'Blueberry blossom in spring: the bushes are in flower.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(26, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(40, 190);
        petal(e, x, y, Math.cos(a) * v, Math.sin(a) * v - 60, rand(2.2, 3.6));
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 42000,
      warm: 12,
      spawn: (e, w) => {
        const vy = rand(30, 70);
        petal(e, rand(-40, w + 40), -20, rand(15, 45), vy, (e.h + 60) / vy);
      },
    },
  },
  leaves: {
    label: 'Red leaves',
    use: 'Autumn: the bushes turn crimson and the season is over.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(20, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(60, 240);
        leaf(e, x, y, Math.cos(a) * v, Math.sin(a) * v - 80, rand(2.2, 3.6));
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 52000,
      warm: 14,
      spawn: (e, w) => {
        const vy = rand(40, 90);
        leaf(e, rand(-40, w + 40), -30, rand(10, 50), vy, (e.h + 70) / vy);
      },
    },
  },
  spooky: {
    label: 'Halloween pies',
    use: 'Dusk with bats over the orchard, pumpkin and blueberry pies.',
    burst(e, x, y, k) {
      for (let i = 0; i < n(7, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(80, 240);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 40,
          drag: 1.1,
          life: rand(2.2, 3.4),
          size: rand(16, 28),
          sway: 40,
          swayF: rand(2, 4),
          shape: 'bat',
          color: '#1a0f2b',
        });
      }
      for (let i = 0; i < n(14, k); i++) {
        const a = rand(0, 6.28);
        const v = rand(30, 140);
        e.add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          drag: 1.2,
          life: rand(1.6, 2.8),
          size: rand(22, 48),
          shape: 'glow',
          color: pick(GLOW),
        });
      }
    },
    ambient: {
      rate: (w, h) => (w * h) / 38000,
      warm: 8,
      spawn: (e, w, h) => {
        if (Math.random() < 0.18) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          e.add({
            x: dir > 0 ? -30 : w + 30,
            y: rand(h * 0.1, h * 0.6),
            vx: dir * rand(70, 130),
            vy: rand(-12, 12),
            life: (w + 80) / 70,
            size: rand(18, 32),
            sway: rand(25, 50),
            swayF: rand(1.5, 3),
            shape: 'bat',
            color: '#1a0f2b',
          });
          return;
        }
        e.add({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-10, 10),
          vy: rand(-14, -4),
          life: rand(4, 8),
          size: rand(30, 70),
          sway: rand(8, 20),
          swayF: rand(0.5, 1.2),
          shape: 'glow',
          color: pick(GLOW),
        });
      },
    },
  },
};
