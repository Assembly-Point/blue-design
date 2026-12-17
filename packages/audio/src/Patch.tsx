/**
 * Patch.tsx: the mixer routing as a node graph with cables, like the FL Studio mixer routing.
 * Channels (effects, music, narrator) are nodes on the left, the two effect sends sit in the middle, the main bus is on the right.
 * A cable's thickness is its level. Drag the round knob on a cable up or down to set the level, click it to connect or cut.
 * Drag from a node's output dot to another node's input dot to make a new cable. Arrow keys on a focused knob also work.
 */

import { Activity, AudioLines, Mic, Music, Volume2 } from 'lucide-react';
import { type ComponentType, type PointerEvent, type SVGProps, useRef, useState } from 'react';
import { type Lang, t } from './catalog';
import type { AudioEngine } from './engine';
import { useAudioSettings } from './hooks';
import { CHANNEL_KEY, EFFECT_KEY } from './MixerParts';
import type { MixerChannel } from './settings';

type Src = Exclude<MixerChannel, 'main'>;
const SOURCES: Src[] = ['sfx', 'music', 'narrator'];
const ICON: Record<MixerChannel, ComponentType<SVGProps<SVGSVGElement>>> = {
  main: Volume2,
  sfx: Activity,
  music: Music,
  narrator: Mic,
};
const NW = 132;
const NH = 46;
const SRC_Y = [24, 112, 200];
const SEND_X = 300;
const SEND_Y = [44, 180];
const MAIN = { x: 520, y: 62, h: 156 };
const port = (x: number, y: number) => ({ x, y });

interface CableProps {
  a: { x: number; y: number };
  b: { x: number; y: number };
  value: number; // 0..1
  on: boolean;
  label: string;
  text: string;
  /** Where on the cable the knob sits, 0 (start) to 1 (end). */
  at?: number;
  onSet: (v: number) => void;
  onToggle: () => void;
}

function Cable({ a, b, value, on, label, text, at = 0.5, onSet, onToggle }: CableProps) {
  const dx = (b.x - a.x) * 0.5;
  const d = `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
  const u = 1 - at;
  const bez = (p0: number, p1: number, p2: number, p3: number) =>
    u * u * u * p0 + 3 * u * u * at * p1 + 3 * u * at * at * p2 + at * at * at * p3;
  const mx = bez(a.x, a.x + dx, b.x - dx, b.x);
  const my = bez(a.y, a.y, b.y, b.y);
  const drag = useRef<{ y: number; v: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, v: value, moved: false };
  };
  const move = (e: PointerEvent) => {
    const s = drag.current;
    if (!s) return;
    const dy = s.y - e.clientY;
    if (Math.abs(dy) > 3) s.moved = true;
    if (s.moved) onSet(Math.min(1, Math.max(0, s.v + dy / 90)));
  };
  const up = () => {
    if (drag.current && !drag.current.moved) onToggle();
    drag.current = null;
  };
  return (
    <g>
      <path
        d={d}
        fill="none"
        strokeLinecap="round"
        className={on ? 'stroke-acc' : 'stroke-mute'}
        strokeDasharray={on ? undefined : '4 5'}
        strokeWidth={on ? 1.5 + value * 5 : 1.5}
        opacity={on ? 0.45 + value * 0.55 : 0.45}
      />
      <g
        opacity={on ? 1 : 0.6}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        className="cursor-ns-resize outline-none [&:focus-visible>circle]:stroke-fg"
        style={{ touchAction: 'none' }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 0.05 : -0.05;
          if (e.key.startsWith('Arrow')) {
            e.preventDefault();
            onSet(Math.min(1, Math.max(0, value + step)));
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        <title>{label}</title>
        <circle
          cx={mx}
          cy={my}
          r={on ? 13 : 9}
          className={on ? 'fill-acc-solid stroke-acc' : 'fill-bg stroke-line'}
          strokeWidth={2}
        />
        <text
          x={mx}
          y={my + 3.5}
          textAnchor="middle"
          fontSize={on ? 10 : 12}
          fontWeight={600}
          className={on ? 'fill-acc-fg' : 'fill-mute'}
        >
          {text}
        </text>
      </g>
    </g>
  );
}

function Node({
  x,
  y,
  w = NW,
  h = NH,
  icon: Icon,
  title,
  sub,
  dim,
  active,
  inPort,
  outPort,
  id,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  sub?: string;
  dim?: boolean;
  active?: boolean;
  inPort?: string;
  outPort?: string;
  id?: string;
}) {
  return (
    <g opacity={dim ? 0.5 : 1}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        className={active ? 'fill-bg stroke-acc' : 'fill-bg stroke-line'}
        strokeWidth={active ? 2 : 1.5}
      />
      <Icon x={x + 10} y={y + h / 2 - 8} width={16} height={16} className="stroke-fg" />
      <text
        x={x + 34}
        y={y + (sub ? h / 2 - 2 : h / 2 + 4)}
        fontSize={12}
        fontWeight={600}
        className="fill-fg"
      >
        {title}
      </text>
      {sub && (
        <text x={x + 34} y={y + h / 2 + 13} fontSize={10} className="fill-mute">
          {sub}
        </text>
      )}
      {inPort && (
        <circle
          data-port={inPort}
          id={id}
          cx={x}
          cy={y + h / 2}
          r={6}
          className="fill-bg stroke-acc"
          strokeWidth={2}
        />
      )}
      {outPort && (
        <circle
          data-out={outPort}
          cx={x + w}
          cy={y + h / 2}
          r={6}
          className="cursor-crosshair fill-acc stroke-bg"
          strokeWidth={2}
          style={{ touchAction: 'none' }}
        />
      )}
    </g>
  );
}

export function Patch({ engine, lang }: { engine: AudioEngine; lang: Lang }) {
  const s = useAudioSettings(engine);
  const svg = useRef<SVGSVGElement>(null);
  const [wire, setWire] = useState<{ from: Src; x: number; y: number } | null>(null);
  const pct = (v: number) => `${Math.round(v * 100)}`;
  const pt = (e: PointerEvent) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((e.clientX - r.left) / r.width) * 660, y: ((e.clientY - r.top) / r.height) * 280 };
  };
  const setSend = (ch: Src, i: 0 | 1, v: number) => {
    const send: [number, number] = [s[ch].send[0], s[ch].send[1]];
    send[i] = v;
    engine.update({ [ch]: { send } });
  };
  const setReturn = (i: number, level: number) =>
    engine.update({ sends: s.sends.map((x, k) => (k === i ? { ...x, level } : x)) });
  const startWire = (e: PointerEvent<SVGSVGElement>) => {
    const out = (e.target as Element).getAttribute('data-out') as Src | null;
    if (!out) return;
    svg.current?.setPointerCapture(e.pointerId);
    setWire({ from: out, ...pt(e) });
  };
  const endWire = (e: PointerEvent<SVGSVGElement>) => {
    if (!wire) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.getAttribute('data-port');
    if (target === 'main') engine.update({ [wire.from]: { toMain: true } });
    else if (target === 'a' || target === 'b') {
      const i = target === 'a' ? 0 : 1;
      if (s[wire.from].send[i] === 0) setSend(wire.from, i, 0.5);
    }
    setWire(null);
  };

  return (
    <div className="overflow-x-auto">
      <svg
        ref={svg}
        viewBox="0 0 660 280"
        className="block h-auto w-full min-w-[560px] select-none"
        role="group"
        aria-label={t('Audio.Mixer.Routing.Title', lang)}
        onPointerDown={startWire}
        onPointerMove={(e) => wire && setWire({ ...wire, ...pt(e) })}
        onPointerUp={endWire}
      >
        {SOURCES.map((ch, k) => {
          const y = SRC_Y[k] as number;
          const o = port(10 + NW, y + NH / 2);
          const c = s[ch];
          return (
            <g key={ch}>
              <Cable
                a={o}
                b={port(MAIN.x, MAIN.y + 50 + k * 28)}
                value={c.volume}
                on={c.toMain && !c.muted}
                label={`${t(CHANNEL_KEY[ch], lang)}: ${t('Audio.Mixer.RouteMain.Tooltip', lang)}`}
                text={c.toMain ? pct(c.volume) : '+'}
                at={0.85}
                onSet={(v) => engine.update({ [ch]: { volume: v } })}
                onToggle={() => engine.update({ [ch]: { toMain: !c.toMain } })}
              />
              {([0, 1] as const).map((i) => (
                <Cable
                  key={i}
                  a={o}
                  b={port(SEND_X, (SEND_Y[i] as number) + NH / 2)}
                  value={c.send[i]}
                  on={c.send[i] > 0 && !c.muted}
                  label={`${t(CHANNEL_KEY[ch], lang)}: ${t('Audio.Mixer.Send.Label', lang)} ${i ? 'B' : 'A'}`}
                  text={c.send[i] > 0 ? pct(c.send[i]) : '+'}
                  at={i ? 0.4 : 0.6}
                  onSet={(v) => setSend(ch, i, v)}
                  onToggle={() => setSend(ch, i, c.send[i] > 0 ? 0 : 0.5)}
                />
              ))}
            </g>
          );
        })}
        {s.sends.map((send, i) => (
          <Cable
            key={i ? 'b' : 'a'}
            a={port(SEND_X + NW, (SEND_Y[i] as number) + NH / 2)}
            b={port(MAIN.x, i ? MAIN.y + MAIN.h - 20 : MAIN.y + 20)}
            value={send.level}
            on={send.level > 0}
            label={`${t('Audio.Mixer.Send.Label', lang)} ${i ? 'B' : 'A'}: ${t('Audio.Mixer.ReturnLevel.Label', lang)}`}
            text={send.level > 0 ? pct(send.level) : '+'}
            onSet={(v) => setReturn(i, v)}
            onToggle={() => setReturn(i, send.level > 0 ? 0 : 0.5)}
          />
        ))}
        {wire && (
          <path
            d={`M${10 + NW},${(SRC_Y[SOURCES.indexOf(wire.from)] as number) + NH / 2} L${wire.x},${wire.y}`}
            className="stroke-acc"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="none"
            pointerEvents="none"
          />
        )}
        {SOURCES.map((ch, k) => (
          <Node
            key={ch}
            x={10}
            y={SRC_Y[k] as number}
            icon={ICON[ch]}
            title={t(CHANNEL_KEY[ch], lang)}
            sub={`${Math.round(s[ch].volume * 100)}%`}
            dim={s[ch].muted}
            outPort={ch}
          />
        ))}
        {s.sends.map((send, i) => (
          <Node
            key={i ? 'b' : 'a'}
            x={SEND_X}
            y={SEND_Y[i] as number}
            icon={AudioLines}
            title={`${t('Audio.Mixer.Send.Label', lang)} ${i ? 'B' : 'A'}`}
            sub={t(EFFECT_KEY[send.effect], lang)}
            inPort={i ? 'b' : 'a'}
          />
        ))}
        <Node
          x={MAIN.x}
          y={MAIN.y}
          w={130}
          h={MAIN.h}
          icon={ICON.main}
          title={t('Audio.Mixer.Main.Label', lang)}
          sub={`${Math.round(s.main.volume * 100)}%`}
          dim={s.main.muted}
          active
          inPort="main"
        />
      </svg>
    </div>
  );
}
