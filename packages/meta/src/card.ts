/**
 * card.ts: draws the share card (the 1200 x 630 picture shown when a link is pasted) as SVG.
 *
 * Where it lives: packages/meta, used by generate.mjs to make the static cards and by route.ts to serve
 * a card for a page on request. The card layouts come from variants.ts.
 *
 * What it gives you: CARD_WIDTH and CARD_HEIGHT fix the size every network expects. CardTokens holds the
 * title, subtitle and colours of one card. darkSkin and lightSkin are the two colour sets, taken from the
 * Blue Design skin tokens so the card matches the site. The render functions (renderPoster, renderPanel,
 * renderCentered) return SVG strings, and wrapText breaks long titles onto lines.
 *
 * Worth knowing: the card is plain SVG, so it renders the same on a server with no browser. Long titles are
 * wrapped, never cut off, so keep the wording short anyway.
 */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;
const FONT = "Inter, 'Segoe UI', Arial, sans-serif";

/** Everything a card needs; colours are the Blue Design skin tokens (see packages/ui theme.css). */
export interface CardTokens {
  title: string;
  subtitle?: string;
  /** App name shown as the eyebrow, e.g. "Blue Design". */
  app: string;
  /** Inner markup of a 24x24 viewBox icon (stroke icons use currentColor). Omit for the app initial. */
  icon?: string;
  colors: { bg: string; panel: string; fg: string; mute: string; acc: string; accFg: string };
}

export const darkSkin: CardTokens['colors'] = {
  bg: '#0d1117',
  panel: '#151b23',
  fg: '#e6edf3',
  mute: '#8b949e',
  acc: '#2f81f7',
  accFg: '#ffffff',
};
export const lightSkin: CardTokens['colors'] = {
  bg: '#ffffff',
  panel: '#f6f8fa',
  fg: '#1f2328',
  mute: '#656d76',
  acc: '#0969da',
  accFg: '#ffffff',
};

export function escapeXml(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Greedy word wrap with an average glyph width estimate (0.56 em for Inter bold); the last line gets an ellipsis. */
export function wrapText(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines: number,
): string[] {
  const perLine = Math.max(4, Math.floor(maxWidth / (fontSize * 0.56)));
  const lines: string[] = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= perLine) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word.length > perLine ? `${word.slice(0, perLine - 1)}…` : word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1] ?? '';
  kept[maxLines - 1] = `${last.slice(0, Math.max(0, perLine - 1)).replace(/[\s,;:.]+$/, '')}…`;
  return kept;
}

function textBlock(
  lines: string[],
  x: number,
  y: number,
  size: number,
  weight: number,
  fill: string,
  anchor: 'start' | 'middle' = 'start',
  lead = 1.18,
): string {
  const tspans = lines
    .map(
      (l, i) =>
        `<tspan x="${x}" dy="${i === 0 ? 0 : Math.round(size * lead)}">${escapeXml(l)}</tspan>`,
    )
    .join('');
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${tspans}</text>`;
}

function iconMark(t: CardTokens, cx: number, cy: number, size: number): string {
  const r = size / 2;
  const glyph = t.icon
    ? `<g transform="translate(${cx - r * 0.5} ${cy - r * 0.5}) scale(${(size * 0.5) / 24})" fill="none" stroke="${t.colors.accFg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${t.icon}</g>`
    : `<text x="${cx}" y="${cy + size * 0.19}" font-family="${FONT}" font-size="${Math.round(size * 0.52)}" font-weight="800" fill="${t.colors.accFg}" text-anchor="middle">${escapeXml(t.app.charAt(0).toUpperCase())}</text>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${t.colors.acc}"/>${glyph}`;
}

const open = (t: CardTokens, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}" role="img" aria-label="${escapeXml(t.title)}"><rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="${t.colors.bg}"/>${extra}`;

/** Variant A, "Poster": left aligned, big title, accent rail and a large icon on the right. */
export function renderPoster(t: CardTokens): string {
  const c = t.colors;
  const title = wrapText(t.title, 84, 700, 3);
  const sub = t.subtitle ? wrapText(t.subtitle, 34, 700, 2) : [];
  const ty = 250 - (title.length - 1) * 40;
  const sy = ty + (title.length - 1) * 99 + 84;
  return `${open(t, `<rect x="0" y="0" width="16" height="${CARD_HEIGHT}" fill="${c.acc}"/><circle cx="1010" cy="315" r="300" fill="${c.panel}"/>`)}${textBlock([t.app.toUpperCase()], 88, 110, 28, 700, c.acc)}${textBlock(title, 88, ty, 84, 800, c.fg)}${textBlock(sub, 88, sy, 34, 400, c.mute, 'start', 1.3)}${iconMark(t, 1010, 315, 280)}</svg>`;
}

/** Variant B, "Centered": icon on top, centred title, subtitle and an accent underline. */
export function renderCentered(t: CardTokens): string {
  const c = t.colors;
  const title = wrapText(t.title, 72, 1000, 2);
  const sub = t.subtitle ? wrapText(t.subtitle, 32, 900, 2) : [];
  const ty = 380;
  const sy = ty + (title.length - 1) * 85 + 70;
  return `${open(t)}${iconMark(t, 600, 150, 150)}${textBlock(title, 600, ty, 72, 800, c.fg, 'middle', 1.18)}${textBlock(sub, 600, sy, 32, 400, c.mute, 'middle', 1.3)}<rect x="540" y="${CARD_HEIGHT - 70}" width="120" height="8" rx="4" fill="${c.acc}"/>${textBlock([t.app.toUpperCase()], 600, CARD_HEIGHT - 90, 24, 700, c.mute, 'middle')}</svg>`;
}

/** Variant C, "Panel": a rounded panel with the icon chip, eyebrow, title and subtitle inside it. */
export function renderPanel(t: CardTokens): string {
  const c = t.colors;
  const title = wrapText(t.title, 68, 900, 3);
  const sub = t.subtitle ? wrapText(t.subtitle, 32, 900, 2) : [];
  const ty = 300 - (title.length - 1) * 30;
  const sy = ty + (title.length - 1) * 80 + 66;
  return `${open(t, `<rect x="60" y="60" width="1080" height="510" rx="32" fill="${c.panel}"/><rect x="60" y="60" width="1080" height="510" rx="32" fill="none" stroke="${c.mute}" stroke-opacity="0.25" stroke-width="2"/>`)}${iconMark(t, 160, 160, 80)}${textBlock([t.app.toUpperCase()], 224, 172, 30, 700, c.acc)}${textBlock(title, 120, ty, 68, 800, c.fg)}${textBlock(sub, 120, sy, 32, 400, c.mute, 'start', 1.3)}</svg>`;
}
