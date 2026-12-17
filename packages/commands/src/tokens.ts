import type { CSSProperties } from 'react';

const v = (name: string, fallback: string) => `var(--ap-${name}, var(--apds-${name}, ${fallback}))`;

/** Design tokens with fallbacks: --ap-* first, then the APDS theme, then a literal. */
export const T = {
  bg: v('bg', '#0d1117'),
  panel: v('panel', '#151b23'),
  line: v('line', '#262e38'),
  fg: v('fg', '#e6edf3'),
  mute: v('mute', '#8b949e'),
  acc: v('acc', '#2f81f7'),
  accFg: v('acc-fg', '#ffffff'),
  bad: v('bad', '#f85149'),
  radius: v('radius', '10px'),
  radiusSm: v('radius-sm', '8px'),
  fast: v('fast', '120ms'),
};

export const font: CSSProperties = {
  fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
};

export const panelStyle: CSSProperties = {
  ...font,
  background: T.panel,
  color: T.fg,
  border: `1px solid ${T.line}`,
  borderRadius: T.radius,
  boxShadow: '0 12px 40px rgba(0,0,0,.45)',
  fontSize: 14,
};

export const kbdStyle: CSSProperties = {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: 11,
  color: T.mute,
  border: `1px solid ${T.line}`,
  borderRadius: 4,
  padding: '1px 5px',
  background: T.bg,
  whiteSpace: 'nowrap',
};

export const btnStyle: CSSProperties = {
  ...font,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  minHeight: 36,
  padding: '0 12px',
  background: T.panel,
  color: T.fg,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusSm,
  fontSize: 14,
  cursor: 'pointer',
};

export const overlayStyle: CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,.5)',
  zIndex: 1000,
};
