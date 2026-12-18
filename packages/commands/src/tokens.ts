/**
 * tokens.ts: the colours, radii and base styles the command UI uses, read from the Blue Design design tokens
 *
 * Context: the palette, menus and history panel are drawn by this package, not by @blue-design/ui, so
 * they need to look like the rest of the app without importing its components. They read the same
 * --ap-* CSS variables that the design system defines, so a skin or a dark-mode switch restyles
 * them automatically.
 * What it implements: T maps each role (background, panel, line, text, muted text, accent, danger,
 * radii, transition speed) to a CSS variable with a fallback colour. The fallback only keeps the
 * palette readable when the token stylesheet has not loaded. font, panelStyle and kbdStyle are the
 * shared base styles for a panel and for a keyboard hint.
 * Gotcha: the fallback colours are dark-theme values, so a light theme must load the tokens or the
 * panel will look dark.
 */
import type { CSSProperties } from 'react';

const v = (name: string, fallback: string) => `var(--ap-${name}, ${fallback})`;

/** Canonical --ap-* tokens; the literal only keeps the palette usable when tokens.css is not loaded. */
export const T = {
  bg: v('bg', '#0d1117'),
  panel: v('surface', '#151b23'),
  line: v('border', '#262e38'),
  fg: v('text', '#e6edf3'),
  mute: v('text-muted', '#8b949e'),
  acc: v('accent', '#2f81f7'),
  accFg: v('accent-text', '#ffffff'),
  bad: v('danger', '#f85149'),
  radius: v('radius-md', '10px'),
  radiusSm: v('radius-sm', '8px'),
  fast: v('dur-fast', '120ms'),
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
