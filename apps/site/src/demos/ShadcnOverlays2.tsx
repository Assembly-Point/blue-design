import { SplitPane } from '@blue-design/ui';
import { useRef, useState } from 'react';
import { useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';

const clamp = (n: number) => Math.min(80, Math.max(20, n));

function ShSplit() {
  const t = useComparisonT();
  const [size, setSize] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const move = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setSize(clamp(((x - r.left) / r.width) * 100));
  };
  return (
    <div className="sh-split" ref={box}>
      <div style={{ width: `${size}%` }}>{t('Site.Comparisons.Demo.Panel.One.Label')}</div>
      <button
        type="button"
        className="sh-handle"
        aria-label={t('Site.Comparisons.Demo.Panel.Resize.Label')}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.buttons === 1 && move(e.clientX)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSize((s) => clamp(s - 2));
          if (e.key === 'ArrowRight') setSize((s) => clamp(s + 2));
        }}
      />
      <div style={{ flex: 1 }}>{t('Site.Comparisons.Demo.Panel.Two.Label')}</div>
    </div>
  );
}

export function ShadcnOverlays2() {
  const t = useComparisonT();
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Panel.Title')}
      name="shadcn/ui"
      themeClass="sh"
      blueDesign={
        <SplitPane
          id="cmp-shadcn-split"
          start={
            <div className="rounded border border-line p-3">
              {t('Site.Comparisons.Demo.Panel.One.Label')}
            </div>
          }
          end={
            <div className="rounded border border-line p-3">
              {t('Site.Comparisons.Demo.Panel.Two.Label')}
            </div>
          }
        />
      }
      other={<ShSplit />}
    />
  );
}
