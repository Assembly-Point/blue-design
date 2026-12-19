/**
 * EmptyStart.tsx: what the canvas shows while the page has no blocks: the starting templates.
 *
 * Where it lives: apps/builder/src, drawn by Canvas.tsx over the middle of the stage.
 * Problem: an empty page with only a sentence leaves a new designer with nothing to do.
 * What it does: shows the template cards (with live miniatures) right on the canvas, so one click
 * starts a page. Dragging a component from the palette onto the page still works around the cards.
 * Gotcha: the wrapper ignores the pointer, only the cards take it, so drops and clicks on the empty
 * page behave as before. It sits outside the zoomed frame so it stays readable at any zoom.
 */
import { TemplateCards } from './TemplateCards';

export function EmptyStart() {
  return (
    <div className="ab-empty">
      <TemplateCards skipBlank />
    </div>
  );
}
