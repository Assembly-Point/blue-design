/**
 * Layers.tsx: the layer tree on the left, a list of every node on the page in stacking order.
 *
 * Where it lives: apps/builder/src, the left column of App.tsx, above the Palette.
 * Problem: on a busy page the Canvas hides nodes, overlaps them or puts them out of reach. The
 * layer tree gives a second, text-based way to find, select, reorder and reparent them.
 * What it does: draws the project as nested rows with an expand arrow for containers, a hide and
 * a lock toggle, and a rename. Rows are drag sources and drop targets (NODE_MIME), and a right
 * click opens the same ContextMenu as the Canvas.
 * Gotcha: a locked node can still be selected and renamed, but the Canvas will not move it.
 */
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Layers as LayersIcon,
  Lock,
  LockOpen,
} from 'lucide-react';
import { useState } from 'react';
import { NODE_MIME } from './Canvas';
import { useT } from './catalog';
import { type BNode, contains, findNode, locate } from './model';
import { getComponent } from './registry';
import { useBuilder } from './store';

type Zone = 'before' | 'inside' | 'after';

interface RowProps {
  node: BNode;
  depth: number;
  onMenu: (id: string, x: number, y: number) => void;
}

function Row({ node, depth, onMenu }: RowProps) {
  const { selected, select, patchNode } = useBuilder();
  const [open, setOpen] = useState(true);
  const [zone, setZone] = useState<Zone | null>(null);
  const t = useT();
  const def = getComponent(node.type);
  const label = node.name || def?.name || node.type;
  const hasKids = node.children.length > 0;

  const zoneOf = (e: React.DragEvent): Zone => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = (e.clientY - r.top) / r.height;
    if (def?.container && t > 0.3 && t < 0.7) return 'inside';
    return t < 0.5 ? 'before' : 'after';
  };

  const onDrop = (e: React.DragEvent) => {
    const id = e.dataTransfer.getData(NODE_MIME);
    const z = zone;
    setZone(null);
    if (!id || !z || id === node.id) return;
    e.preventDefault();
    const st = useBuilder.getState();
    const dragged = findNode(st.project.root, id);
    if (!dragged || contains(dragged, node.id)) return;
    if (z === 'inside') return st.move(id, node.id, Number.MAX_SAFE_INTEGER);
    const loc = locate(st.project.root, node.id);
    if (!loc) return;
    const from = locate(st.project.root, id);
    const sameParent = from?.parent?.id === loc.parent?.id;
    let index = loc.index + (z === 'after' ? 1 : 0);
    if (sameParent && from && from.index < index) index -= 1;
    st.move(id, loc.parent?.id ?? null, index);
  };

  return (
    <li>
      <div
        role="treeitem"
        tabIndex={0}
        aria-selected={selected === node.id}
        onKeyDown={(e) => e.key === 'Enter' && select(node.id)}
        className={`ab-row${selected === node.id ? ' is-selected' : ''}${zone ? ` drop-${zone}` : ''}`}
        style={{ paddingLeft: 6 + depth * 14 }}
        draggable
        data-testid={`layer-${node.id}`}
        onDragStart={(e) => e.dataTransfer.setData(NODE_MIME, node.id)}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes(NODE_MIME)) return;
          e.preventDefault();
          setZone(zoneOf(e));
        }}
        onDragLeave={() => setZone(null)}
        onDrop={onDrop}
        onClick={() => select(node.id)}
        onContextMenu={(e) => {
          e.preventDefault();
          select(node.id);
          onMenu(node.id, e.clientX, e.clientY);
        }}
      >
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={open ? t('Builder.Layers.Collapse.Label') : t('Builder.Layers.Expand.Label')}
          style={{ visibility: hasKids ? 'visible' : 'hidden' }}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(!open);
          }}
        >
          {open ? <ChevronDown size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />}
        </button>
        <span className="ab-row-label">{label}</span>
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={node.hidden ? t('Builder.Layers.Show.Label') : t('Builder.Layers.Hide.Label')}
          aria-pressed={!!node.hidden}
          onClick={(e) => {
            e.stopPropagation();
            patchNode(node.id, { hidden: !node.hidden });
          }}
        >
          {node.hidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
        </button>
        <button
          type="button"
          className="ab-icon-btn"
          aria-label={
            node.locked ? t('Builder.Layers.Unlock.Label') : t('Builder.Layers.Lock.Label')
          }
          aria-pressed={!!node.locked}
          onClick={(e) => {
            e.stopPropagation();
            patchNode(node.id, { locked: !node.locked });
          }}
        >
          {node.locked ? <Lock size={14} aria-hidden /> : <LockOpen size={14} aria-hidden />}
        </button>
      </div>
      {hasKids && open && (
        <ul>
          {node.children.map((c) => (
            <Row key={c.id} node={c} depth={depth + 1} onMenu={onMenu} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Layers({ onMenu }: { onMenu: RowProps['onMenu'] }) {
  const root = useBuilder((s) => s.project.root);
  const t = useT();
  return (
    <section className="ab-panel" aria-label={t('Builder.Layers.Label')}>
      <header className="ab-panel-head">
        <LayersIcon size={14} aria-hidden /> {t('Builder.Layers.Title')}
      </header>
      <div className="ab-scroll">
        {root.length === 0 ? (
          <p className="ab-muted">{t('Builder.Layers.Page.Empty')}</p>
        ) : (
          <ul className="ab-tree" data-testid="layers">
            {root.map((n) => (
              <Row key={n.id} node={n} depth={0} onMenu={onMenu} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
