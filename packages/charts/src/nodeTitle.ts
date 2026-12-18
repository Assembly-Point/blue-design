import { NODE_W } from './graphModel';

/** Title size on screen, in px, when the graph is zoomed out below 100 percent. */
export const TITLE_SCREEN_PX = 12;
const CHAR_PX = 6.5;

/**
 * Title as it fits a node of the given width at zoom k. Below 100 percent the title stays TITLE_SCREEN_PX on screen
 * (see NodeEditor), so it is cut to the node width, with an ellipsis, instead of shrinking.
 */
export function nodeTitle(label: string, k: number, width = NODE_W): string {
  if (k >= 1) return label;
  const chars = Math.max(4, Math.floor(((width - 20) * k) / CHAR_PX));
  return label.length <= chars ? label : `${label.slice(0, chars - 1)}…`;
}

/** Font size in SVG user units that keeps the title at TITLE_SCREEN_PX on screen. */
export const titleFontSize = (k: number) => (k < 1 ? TITLE_SCREEN_PX / k : undefined);
