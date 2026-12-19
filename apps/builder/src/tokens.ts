/**
 * tokens.ts: the skins and element styles of the page being designed (not the builder's own look).
 *
 * Where it lives: apps/builder/src. The Canvas, the live preview and the exported HTML all read
 * from here, so a page looks the same in all three places.
 * Problem: a designer picks a theme (light or dark) and a skin, and every element must follow. The
 * design system already owns the skins (packages/tokens: tokens.css plus skins.css, listed by SKINS),
 * so the builder must not keep a second palette that drifts from them.
 * What it does: re-exports the design system's SKINS, maps the three skins of older saved projects
 * (apds, paper, mono) onto them (normalizeSkin), gives each skin a translated label (useSkinLabel),
 * builds the real token stylesheet for an export from the package CSS (tokenStylesheet), and holds
 * ELEMENT_CSS, the element rules shared by canvas and export.
 * Gotcha: the short names the elements read (--ap-panel, --ap-fg, --ap-acc ...) are aliases of the
 * real tokens, declared in ELEMENT_CSS on .ap-page. A new skin needs no change here: add it to
 * packages/tokens and it appears in the pickers.
 */
import { type MessageKey, SKINS, type Skin, useTokensT } from '@blue-design/tokens';
import skinsCss from '@blue-design/tokens/skins.css?raw';
import tokensCss from '@blue-design/tokens/tokens.css?raw';

export type Theme = 'light' | 'dark';
export { SKINS, type Skin };

/** Skins that older saved projects used, and the design-system skin each one opens with. */
const LEGACY_SKINS: Record<string, Skin> = { apds: 'default', paper: 'sable', mono: 'default' };

/** A saved skin name, old or new, as a skin that exists today. */
export function normalizeSkin(raw: unknown): Skin {
  if (typeof raw !== 'string') return 'default';
  if ((SKINS as readonly string[]).includes(raw)) return raw as Skin;
  return LEGACY_SKINS[raw] ?? 'default';
}

/** catalog key of a skin: the id with a capital, except the one two-word id. */
const skinKey = (s: Skin): string =>
  `Tokens.Theme.Skin.${s === 'bluelist' ? 'BlueList' : s.charAt(0).toUpperCase() + s.slice(1)}.Label`;

/** The translated skin name from the tokens catalog; the id itself when the catalog has no entry yet. */
export function useSkinLabel(): (s: Skin) => string {
  const tr = useTokensT();
  return (s) => {
    const key = skinKey(s);
    const out = tr(key as MessageKey);
    return out === key ? s : out;
  };
}

/**
 * The top-level rule blocks of the skin stylesheet, so an export carries only the chosen skin.
 * A small brace scanner: skins.css has no strings with braces, only comments and flat rules.
 */
export function skinBlocks(css: string, skin: Skin): string {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < plain.length; i++) {
    const c = plain[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        const block = plain.slice(start, i + 1).trim();
        if (block.includes(`[data-skin="${skin}"]`)) out.push(block);
        start = i + 1;
      }
    }
  }
  return out.join('\n');
}

const strip = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Stylesheet for the exported page: the real design-system tokens (both modes, chosen by data-mode
 * on the html element) plus the rules of the chosen skin. Read from the package CSS itself.
 */
export const tokenStylesheet = (skin: Skin): string =>
  `${strip(tokensCss)}\n${strip(skinBlocks(skinsCss, skin))}`;

/** Attributes that put the design-system skin and mode on an element (canvas frame, builder root). */
export const skinAttrs = (theme: Theme, skin: Skin) => ({
  'data-skin': skin,
  'data-mode': theme,
});

/** Element styles shared by the canvas and the export. Every value reads a token with a fallback. */
export const ELEMENT_CSS = `
.ap-page,.ab-app{--ap-panel:var(--ap-surface);--ap-line:var(--ap-border);--ap-fg:var(--ap-text);--ap-mute:var(--ap-text-muted);--ap-acc:var(--ap-accent);--ap-acc-solid:var(--ap-accent-solid);--ap-acc-fg:var(--ap-accent-text)}
.ap-page{margin:0;min-height:100vh;background:var(--ap-bg,#fff);color:var(--ap-fg,#1f2328);font-family:var(--ap-font,system-ui,sans-serif);font-size:16px;line-height:1.5;position:relative}
.ap-page *,.ap-page *::before,.ap-page *::after{box-sizing:border-box}
.ap-layers{display:grid;grid-template-columns:minmax(0,1fr);align-content:start}
.ap-layers>*{grid-area:1/1}
.ap-flow{align-self:start;min-width:0}
.ap-free{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;padding-bottom:64px;min-width:0}
.ap-abs{grid-area:1/1;justify-self:start;align-self:start}
.ap-abs[data-sized]>*{width:100%;height:100%;box-sizing:border-box}
.ap-box{display:block}
.ap-stack{display:flex}
.ap-grid{display:grid}
.ap-text{margin:0}
.ap-btn{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--ap-radius-sm,6px);border:1px solid var(--ap-line,#d8dee4);background:var(--ap-panel,#f6f8fa);color:var(--ap-fg,#1f2328);font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
.ap-btn[data-variant="primary"]{background:var(--ap-acc-solid,#0969da);border-color:var(--ap-acc-solid,#0969da);color:var(--ap-acc-fg,#fff)}
.ap-btn[data-variant="ghost"]{background:transparent;border-color:transparent}
.ap-btn:hover{filter:brightness(1.08)}
.ap-field{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--ap-mute,#656d76)}
.ap-input{padding:8px 10px;border-radius:var(--ap-radius-sm,6px);border:1px solid var(--ap-line,#d8dee4);background:var(--ap-bg,#fff);color:var(--ap-fg,#1f2328);font:inherit}
.ap-input:focus{outline:2px solid var(--ap-acc,#0969da);outline-offset:1px}
.ap-img{display:block;max-width:100%;height:auto}
.ap-icon{display:inline-block;vertical-align:middle;flex:none}
`;
