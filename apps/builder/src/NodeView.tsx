/**
 * NodeView.tsx: draws one block of the page, and the page's top-level blocks as layers.
 *
 * Where it lives: apps/builder/src. Used by Canvas (editing), TemplateThumb (the miniature in the
 * new-page popup) and anything else that must show a project the way the export will.
 * Problem: the canvas, the thumbnails and the export must draw a block the same way, and one broken
 * block must not blank the whole page.
 * What it does: NodeView renders a node through its registry definition inside an error Boundary;
 * a free block (with a position) gets its margin placement from layout.ts. PageRoot sorts the
 * top-level blocks into the flow layer and the free layer (same markup as export.ts). DragCtx carries
 * the block being dragged so it follows the pointer before the drop is committed.
 * Gotcha: wrappers of flow blocks are display:contents, so measure with boxEl from measure.ts.
 */
import { Component, createContext, type ErrorInfo, type ReactNode, useContext } from 'react';
import { useT } from './catalog';
import { freeBox, splitRoot } from './layout';
import type { BNode, Pos } from './model';
import { getComponent, resolveProps } from './registry';

/** The block being dragged. ids lists the whole group when several free blocks move together. */
export interface Dragging {
  id: string;
  pos: Pos;
  delta?: Pos;
  ids?: string[];
}

export const DragCtx = createContext<Dragging | null>(null);

function BrokenNote({ type }: { type: string }) {
  const t = useT();
  return <div className="ab-missing">{t('Builder.Canvas.Broken.Error', { type })}</div>;
}

export class Boundary extends Component<
  { children: ReactNode; type: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: Error, info: ErrorInfo) {
    console.warn('[builder] component failed', e, info);
  }
  render() {
    return this.state.failed ? <BrokenNote type={this.props.type} /> : this.props.children;
  }
}

export function NodeView({ node }: { node: BNode }) {
  const drag = useContext(DragCtx);
  const t = useT();
  if (node.hidden) return null;
  const def = getComponent(node.type);
  // A block dragged along with its group follows the primary block's offset.
  const offset = drag?.ids?.includes(node.id) && drag.id !== node.id ? drag.delta : undefined;
  // A flow block being dragged stays put; the ghost box in the overlay shows where it will land.
  const pos =
    drag?.id === node.id && node.pos
      ? drag.pos
      : offset && node.pos
        ? { x: node.pos.x + offset.x, y: node.pos.y + offset.y }
        : node.pos;
  const kids = node.children.map((c) => <NodeView key={c.id} node={c} />);
  const content = def ? (
    <Boundary type={node.type}>
      {def.render(resolveProps(def, node.props), kids.length ? kids : undefined)}
    </Boundary>
  ) : (
    <div className="ab-missing">{t('Builder.Canvas.Missing.Error', { type: node.type })}</div>
  );
  return (
    <div
      data-node-id={node.id}
      data-container={def?.container ? 'true' : undefined}
      className={pos ? 'ap-abs' : undefined}
      data-sized={pos && (node.size?.w || node.size?.h) ? '' : undefined}
      style={pos ? freeBox(pos, node.size) : { display: 'contents' }}
    >
      {content}
    </div>
  );
}

/**
 * The top-level blocks of a page. Free blocks live in one grid layer so the page grows to fit
 * them; a page with both kinds overlays the two layers in one cell (see layout.ts).
 */
export function PageRoot({ nodes }: { nodes: BNode[] }) {
  const { flow, free } = splitRoot(nodes);
  const flowEls = flow.map((n) => <NodeView key={n.id} node={n} />);
  if (!free.length) return <>{flowEls}</>;
  const freeLayer = (
    <div className="ap-free">
      {free.map((n) => (
        <NodeView key={n.id} node={n} />
      ))}
    </div>
  );
  if (!flow.length) return freeLayer;
  return (
    <div className="ap-layers">
      <div className="ap-flow">{flowEls}</div>
      {freeLayer}
    </div>
  );
}
