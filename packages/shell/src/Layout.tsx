/**
 * Layout.tsx: the app shell, the frame every APDS app draws its screens in.
 *
 * Context: every app has the same skeleton: a title bar, an optional sidebar, a main area, an
 * inspector, a dock and, on phones, a bottom bar. AppShell puts those regions together once, so
 * apps supply only their content and the layout rules stay the same across the suite.
 * What it implements: AppShell lays out the regions from its props (title, topActions, sidebar,
 * inspector, dock, mobileNav, children). The sidebar, inspector and dock resize by dragging or by
 * arrow keys (useResize; the size maths is in layout-math.ts). Widget is a small card for
 * dashboard tiles, with a compact or expanded size chosen from its width (sizeForWidth).
 * Gotcha: the resize handles are keyboard accessible and report their value to assistive tech,
 * so keep each rail's min and max sensible.
 */
import { EconomyButton } from '@apds/adaptive';
import { Maximize2, Menu, Minimize2, PanelBottom, PanelRight } from 'lucide-react';
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useT } from './catalog';
import { clamp, resizePanel, sizeForWidth, type WidgetSize } from './layout-math';
import { Btn } from './parts';
import './shell.css';

export interface AppShellProps {
  title: ReactNode;
  topActions?: ReactNode;
  sidebar?: ReactNode;
  inspector?: ReactNode;
  dock?: ReactNode;
  /** Bottom bar on phones (see MobileNav). */
  mobileNav?: ReactNode;
  children: ReactNode;
}

/** Drag or arrow-key resize for a rail. Returns the size and separator props. */
function useResize(initial: number, min: number, max: number, edge: 'left' | 'right' | 'top') {
  const [size, setSize] = useState(initial);
  const start = useRef<{ p: number; s: number } | null>(null);
  const sign = edge === 'right' ? 1 : -1;
  const axis = edge === 'top' ? 'clientY' : 'clientX';
  const grip = {
    'aria-orientation': (edge === 'top' ? 'horizontal' : 'vertical') as 'horizontal' | 'vertical',
    'aria-valuenow': size,
    'aria-valuemin': min,
    'aria-valuemax': max,
    tabIndex: 0,
    onPointerDown: (e: React.PointerEvent) => {
      (e.target as Element).setPointerCapture(e.pointerId);
      start.current = { p: e[axis], s: size };
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (start.current)
        setSize(resizePanel(start.current.s, sign * (e[axis] - start.current.p), min, max));
    },
    onPointerUp: () => {
      start.current = null;
    },
    onKeyDown: (e: KeyboardEvent) => {
      const step = e.shiftKey ? 40 : 10;
      const grow = edge === 'top' ? 'ArrowUp' : edge === 'right' ? 'ArrowRight' : 'ArrowLeft';
      const shrink = edge === 'top' ? 'ArrowDown' : edge === 'right' ? 'ArrowLeft' : 'ArrowRight';
      if (e.key === grow) setSize((s) => clamp(s + step, min, max));
      else if (e.key === shrink) setSize((s) => clamp(s - step, min, max));
    },
  };
  return { size, grip };
}

/** Top bar, left sidebar, right inspector slot and bottom dock. Rails resize and collapse; phones stack. */
export function AppShell({
  title,
  topActions,
  sidebar,
  inspector,
  dock,
  mobileNav,
  children,
}: AppShellProps) {
  const t = useT();
  const [sideOpen, setSideOpen] = useState(true);
  const [inspOpen, setInspOpen] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const side = useResize(240, 160, 420, 'right');
  const insp = useResize(300, 200, 520, 'left');
  const dockSize = useResize(160, 80, 480, 'top');
  const style = {
    '--aps-side': sidebar ? `${sideOpen ? side.size : 48}px` : '0px',
    '--aps-insp': inspector ? `${inspOpen ? insp.size : 48}px` : '0px',
  } as CSSProperties;

  return (
    <div className="aps aps-frame" style={style}>
      <header className="aps-top">
        {sidebar && (
          <Btn
            className="aps-ghost"
            icon={<Menu size={18} />}
            aria-label={t('Menu.Nav.Label')}
            aria-expanded={sideOpen}
            onClick={() => setSideOpen((v) => !v)}
          />
        )}
        <strong style={{ flex: 1, minWidth: 0 }}>{title}</strong>
        {topActions}
        <EconomyButton />
        {inspector && (
          <Btn
            className="aps-ghost"
            icon={<PanelRight size={18} />}
            aria-label={t('Shell.Inspector.Label')}
            aria-expanded={inspOpen}
            onClick={() => setInspOpen((v) => !v)}
          />
        )}
        {dock && (
          <Btn
            className="aps-ghost"
            icon={<PanelBottom size={18} />}
            aria-label={t('Shell.Dock.Label')}
            aria-expanded={dockOpen}
            onClick={() => setDockOpen((v) => !v)}
          />
        )}
      </header>
      <div className="aps-body" style={{ gridRow: 2 }}>
        {sidebar && (
          <aside className="aps-rail" data-side="left" data-collapsed={!sideOpen}>
            {sidebar}
            {/* biome-ignore lint/a11y/useSemanticElements: focusable splitter, hr cannot take focus semantics */}
            <div
              role="separator"
              className="aps-grip"
              data-edge="right"
              aria-label={t('Shell.Resize.Label')}
              {...side.grip}
            />
          </aside>
        )}
        <main className="aps-main" style={sidebar ? undefined : { gridColumn: 1 }}>
          {children}
        </main>
        {inspector && (
          <aside className="aps-rail" data-side="right" data-collapsed={!inspOpen}>
            {inspector}
            {/* biome-ignore lint/a11y/useSemanticElements: focusable splitter, hr cannot take focus semantics */}
            <div
              role="separator"
              className="aps-grip"
              data-edge="left"
              aria-label={t('Shell.Resize.Label')}
              {...insp.grip}
            />
          </aside>
        )}
      </div>
      {dock && (
        <section
          className="aps-dock"
          data-collapsed={!dockOpen}
          style={dockOpen ? { height: dockSize.size, gridRow: 3 } : { gridRow: 3 }}
        >
          {/* biome-ignore lint/a11y/useSemanticElements: focusable splitter, hr cannot take focus semantics */}
          <div
            role="separator"
            className="aps-grip"
            data-edge="top"
            aria-label={t('Shell.Resize.Label')}
            {...dockSize.grip}
          />
          {dock}
        </section>
      )}
      {mobileNav}
    </div>
  );
}

/** Widget that goes compact when narrow and lets the user force expanded. Measures its own width. */
export function Widget({
  title,
  compact,
  children,
  threshold = 280,
}: {
  title: string;
  /** Short view (always shown). */
  compact: ReactNode;
  /** Extra detail, only when expanded. */
  children?: ReactNode;
  threshold?: number;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState<WidgetSize>('expanded');
  const [forced, setForced] = useState<WidgetSize | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(
      ([e]) => e && setAuto(sizeForWidth(e.contentRect.width, threshold)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [threshold]);
  const size = forced ?? auto;
  return (
    <div ref={ref} className="aps aps-widget" data-size={size}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <strong style={{ flex: 1 }}>{title}</strong>
        <Btn
          className="aps-ghost"
          icon={size === 'compact' ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          aria-label={
            size === 'compact' ? t('Shell.Panel.Expand.Label') : t('Shell.Panel.Collapse.Label')
          }
          onClick={() => setForced(size === 'compact' ? 'expanded' : 'compact')}
        />
      </div>
      {compact}
      {size === 'expanded' && <div className="aps-widget-more">{children}</div>}
    </div>
  );
}
