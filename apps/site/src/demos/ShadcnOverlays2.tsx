import { SplitPane } from '@apds/ui';
import { useRef, useState } from 'react';
import { Pair } from './Pair';

const clamp = (n: number) => Math.min(80, Math.max(20, n));

function ShSplit() {
  const [size, setSize] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const move = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setSize(clamp(((x - r.left) / r.width) * 100));
  };
  return (
    <div className="sh-split" ref={box}>
      <div style={{ width: `${size}%` }}>One</div>
      <button
        type="button"
        className="sh-handle"
        aria-label="Resize panels"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.buttons === 1 && move(e.clientX)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSize((s) => clamp(s - 2));
          if (e.key === 'ArrowRight') setSize((s) => clamp(s + 2));
        }}
      />
      <div style={{ flex: 1 }}>Two</div>
    </div>
  );
}

export function ShadcnOverlays2() {
  return (
    <Pair
      title="Resizable panels"
      name="shadcn/ui"
      themeClass="sh"
      apds={
        <SplitPane
          id="cmp-shadcn-split"
          start={<div className="rounded border border-line p-3">One</div>}
          end={<div className="rounded border border-line p-3">Two</div>}
        />
      }
      other={<ShSplit />}
    />
  );
}
