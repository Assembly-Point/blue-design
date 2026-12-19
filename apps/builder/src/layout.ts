/**
 * layout.ts: how a page puts its blocks on the canvas and in the export, in one place.
 *
 * Where it lives: apps/builder/src. NodeView/PageRoot (canvas), export.ts and store.ts read it.
 * Problem: a free block (one with a position) used to be position:absolute, which takes no room in
 * its page. A block taller than the page was cut, and the exported page could not know how tall to
 * be, because the height of a block is only known once it is drawn.
 * What it does: a free block is a grid item in the single cell of an .ap-free layer, pushed to its
 * place with margins (top and left). A grid cell is as tall as its tallest item including margins, so
 * the page grows to fit every free block with no height stored anywhere, in the canvas, the live
 * preview and the exported file alike. splitRoot sorts the top-level blocks into the flow layer and
 * the free layer, and nextFreeSpot finds the place under the existing blocks for a new one.
 * Gotcha: CSS for .ap-free, .ap-layers and .ap-abs is in ELEMENT_CSS (tokens.ts). Change the two
 * together. Positions are page pixels; margins are used instead of left/top on purpose.
 */
import type { BNode, Pos } from './model';

export interface FreeBox {
  margin: string;
  width?: string;
  height?: string;
}

const px = (n: number, round: boolean) => `${round ? Math.round(n) : n}px`;

/** The inline style of a free block: where it sits, and its fixed size when it has one. */
export function freeBox(pos: Pos, size: BNode['size'], round = false): FreeBox {
  return {
    margin: `${px(pos.y, round)} 0 0 ${px(pos.x, round)}`,
    width: size?.w ? px(size.w, round) : undefined,
    height: size?.h ? px(size.h, round) : undefined,
  };
}

/** The same style as a CSS declaration string, for the exported file. */
export function freeCss(box: FreeBox): string {
  return `margin:${box.margin}${box.width ? `;width:${box.width}` : ''}${box.height ? `;height:${box.height}` : ''}`;
}

/** Top-level blocks in the flow (stacked in order) and free ones (placed by position). */
export function splitRoot(root: BNode[]): { flow: BNode[]; free: BNode[] } {
  const live = root.filter((n) => !n.hidden);
  return { flow: live.filter((n) => !n.pos), free: live.filter((n) => !!n.pos) };
}

const snap8 = (n: number) => Math.ceil(n / 8) * 8;
const GAP = 24;
const FALLBACK_H = 96;

/**
 * The spot for a block added without a drop point: left margin, just under the lowest block.
 * bottomOf returns the measured bottom edge of a block in page pixels (undefined when it is not
 * drawn); without it, the stored position and height are used, with a typical height for an
 * auto-sized block.
 */
export function nextFreeSpot(root: BNode[], bottomOf?: (n: BNode) => number | undefined): Pos {
  let bottom = 0;
  for (const n of root) {
    if (n.hidden) continue;
    const measured = bottomOf?.(n);
    const guess = n.pos ? n.pos.y + (n.size?.h ?? FALLBACK_H) : 0;
    bottom = Math.max(bottom, measured ?? guess);
  }
  return { x: 48, y: root.length ? snap8(bottom + GAP) : 48 };
}
