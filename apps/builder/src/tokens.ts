/**
 * tokens.ts: the colour, type and spacing tokens of the page being designed (not the builder's own look).
 *
 * Where it lives: apps/builder/src. The Canvas, the live preview and the exported HTML all read
 * from here, so a page looks the same in all three places.
 * Problem: a designer picks a theme (light or dark) and a skin (blue-design, paper, mono), and every
 * element must follow. Keeping one copy of each colour stops the three outputs drifting apart.
 * What it does: PALETTES holds the values for each skin and theme. tokenVars() returns them as CSS
 * variables for the Canvas, tokenStylesheet() writes a full stylesheet for an export, and
 * ELEMENT_CSS adds the shared element rules.
 * Gotcha: this is for the designed page only. The builder's own chrome uses the design system
 * from packages/ui, so do not style the builder UI from here.
 */
export type Theme = 'light' | 'dark';
export type Skin = 'blue-design' | 'paper' | 'mono';
export const SKINS: Skin[] = ['blue-design', 'paper', 'mono'];

type Palette = Record<string, string>;

const PALETTES: Record<Skin, Record<Theme, Palette>> = {
  'blue-design': {
    dark: {
      bg: '#0d1117',
      panel: '#151b23',
      line: '#262e38',
      fg: '#e6edf3',
      mute: '#8b949e',
      acc: '#2f81f7',
      'acc-fg': '#ffffff',
    },
    light: {
      bg: '#ffffff',
      panel: '#f6f8fa',
      line: '#d8dee4',
      fg: '#1f2328',
      mute: '#656d76',
      acc: '#0969da',
      'acc-fg': '#ffffff',
    },
  },
  paper: {
    dark: {
      bg: '#1c1917',
      panel: '#292524',
      line: '#44403c',
      fg: '#f5f5f4',
      mute: '#a8a29e',
      acc: '#f59e0b',
      'acc-fg': '#1c1917',
    },
    light: {
      bg: '#faf7f2',
      panel: '#f1ebe0',
      line: '#e0d6c4',
      fg: '#292524',
      mute: '#78716c',
      acc: '#b45309',
      'acc-fg': '#ffffff',
    },
  },
  mono: {
    dark: {
      bg: '#0a0a0a',
      panel: '#171717',
      line: '#2e2e2e',
      fg: '#fafafa',
      mute: '#a3a3a3',
      acc: '#e5e5e5',
      'acc-fg': '#0a0a0a',
    },
    light: {
      bg: '#ffffff',
      panel: '#f5f5f5',
      line: '#d4d4d4',
      fg: '#0a0a0a',
      mute: '#525252',
      acc: '#171717',
      'acc-fg': '#ffffff',
    },
  },
};

const SHARED: Palette = {
  radius: '10px',
  'radius-sm': '6px',
  space: '8px',
  font: "system-ui, -apple-system, 'Segoe UI', sans-serif",
};

const decl = (p: Palette) =>
  Object.entries(p)
    .map(([k, v]) => `--ap-${k}:${v}`)
    .join(';');

/** CSS custom properties for one theme and skin, ready for an inline style attribute. */
export const tokenDeclarations = (theme: Theme, skin: Skin): string =>
  decl({ ...SHARED, ...PALETTES[skin][theme] });

export function tokenVars(theme: Theme, skin: Skin): Record<string, string> {
  return Object.fromEntries(
    Object.entries({ ...SHARED, ...PALETTES[skin][theme] }).map(([k, v]) => [`--ap-${k}`, v]),
  );
}

/** Stylesheet for the exported page: both themes, chosen by data-theme. */
export const tokenStylesheet = (skin: Skin): string =>
  `:root{${decl({ ...SHARED, ...PALETTES[skin].light })}}` +
  `:root[data-theme="dark"]{${decl(PALETTES[skin].dark)}}` +
  `:root[data-theme="light"]{${decl(PALETTES[skin].light)}}`;

/** Element styles shared by the canvas and the export. Every value reads a token with a fallback. */
export const ELEMENT_CSS = `
.ap-page{margin:0;min-height:100vh;background:var(--ap-bg,#fff);color:var(--ap-fg,#1f2328);font-family:var(--ap-font,system-ui,sans-serif);font-size:16px;line-height:1.5;position:relative}
.ap-page *,.ap-page *::before,.ap-page *::after{box-sizing:border-box}
.ap-abs{position:absolute}
.ap-abs[data-sized]>*{width:100%;height:100%;box-sizing:border-box}
.ap-box{display:block}
.ap-stack{display:flex}
.ap-grid{display:grid}
.ap-text{margin:0}
.ap-btn{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--ap-radius-sm,6px);border:1px solid var(--ap-line,#d8dee4);background:var(--ap-panel,#f6f8fa);color:var(--ap-fg,#1f2328);font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
.ap-btn[data-variant="primary"]{background:var(--ap-acc,#0969da);border-color:var(--ap-acc,#0969da);color:var(--ap-acc-fg,#fff)}
.ap-btn[data-variant="ghost"]{background:transparent;border-color:transparent}
.ap-btn:hover{filter:brightness(1.08)}
.ap-field{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--ap-mute,#656d76)}
.ap-input{padding:8px 10px;border-radius:var(--ap-radius-sm,6px);border:1px solid var(--ap-line,#d8dee4);background:var(--ap-bg,#fff);color:var(--ap-fg,#1f2328);font:inherit}
.ap-input:focus{outline:2px solid var(--ap-acc,#0969da);outline-offset:1px}
.ap-img{display:block;max-width:100%;height:auto}
.ap-icon{display:inline-block;vertical-align:middle;flex:none}
`;
