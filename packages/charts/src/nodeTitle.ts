import { NODE_W, TITLE_CHAR_UNITS, TITLE_INSET, TITLE_X } from './graphModel';

/**
 * Title as it fits a card of the given width. The title scales with the card at every zoom (like the
 * pins and the body), so a card sized with nodeWidth never cuts it; this only guards a card made narrower
 * by hand, and ends the title with an ellipsis instead of running into the status dot.
 */
export function nodeTitle(label: string, width = NODE_W): string {
  const chars = Math.max(4, Math.floor((width - TITLE_X - TITLE_INSET) / TITLE_CHAR_UNITS));
  return label.length <= chars ? label : `${label.slice(0, chars - 1)}…`;
}
