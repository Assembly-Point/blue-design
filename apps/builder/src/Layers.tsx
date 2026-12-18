/**
 * Layers.tsx: the page hierarchy, shown with the shared Tree (layers variant) from @blue-design/data.
 *
 * Where it lives: apps/builder/src, the top of the right column, above the Inspector.
 * Problem: the designer must see what is on the page, what is inside what, and reorder it without
 * leaving the panel. A home-made list drifted from the rest of Blue Design, so this reuses the shared Tree.
 * What it does: turns the page tree (BNode) into the flat list Tree wants, and turns every change
 * (drag to reorder or nest, eye, lock) back into a new page tree committed through the store, so
 * undo and redo cover it. Selection is shared with the canvas. Right click opens the context menu.
 * Gotcha: a node dropped inside something that is not a container is refused, and a node moved
 * under a parent loses its free position (only top-level nodes are positioned freely).
 */
import { Tree, type TreeNode } from '@blue-design/data';
import { Group, Layers as LayersIcon, Square } from 'lucide-react';
import { useMemo } from 'react';
import { useT } from './catalog';
import type { BNode } from './model';
import { getComponent } from './registry';
import { useBuilder } from './store';

const label = (n: BNode) => n.name || getComponent(n.type)?.name || n.type;

/** Each row shows its kind as an icon, and, when it has a custom name, the kind behind that name. */
function flatten(nodes: BNode[], parentId: string | null, out: TreeNode[] = []): TreeNode[] {
  for (const n of nodes) {
    const def = getComponent(n.type);
    const kind = def?.container ? <Group className="size-3.5" /> : <Square className="size-3.5" />;
    out.push({
      id: n.id,
      parentId,
      label: label(n),
      hidden: n.hidden,
      locked: n.locked,
      icon: kind,
      detail: n.name ? def?.name : undefined,
    });
    flatten(n.children, n.id, out);
  }
  return out;
}

/** Rebuilds the page tree from the flat list, keeping every node's own data. Null when a drop is invalid. */
function rebuild(flat: TreeNode[], root: BNode[]): BNode[] | null {
  const byId = new Map<string, BNode>();
  const index = (ns: BNode[]) => {
    for (const n of ns) {
      byId.set(n.id, n);
      index(n.children);
    }
  };
  index(root);
  const kids = new Map<string | null, BNode[]>();
  for (const f of flat) {
    const base = byId.get(f.id);
    if (!base) return null;
    if (f.parentId && !getComponent(byId.get(f.parentId)?.type ?? '')?.container) return null;
    const next: BNode = { ...base, hidden: f.hidden, locked: f.locked };
    if (!next.hidden) delete next.hidden;
    if (!next.locked) delete next.locked;
    if (f.parentId !== null) delete next.pos;
    const list = kids.get(f.parentId) ?? [];
    list.push(next);
    kids.set(f.parentId, list);
  }
  const build = (n: BNode): BNode => ({ ...n, children: (kids.get(n.id) ?? []).map(build) });
  return (kids.get(null) ?? []).map(build);
}

export function Layers({ onMenu }: { onMenu: (id: string, x: number, y: number) => void }) {
  const project = useBuilder((s) => s.project);
  const selected = useBuilder((s) => s.selected);
  const nodes = useMemo(() => flatten(project.root, null), [project.root]);
  const t = useT();
  return (
    <section className="ab-panel" aria-label={t('Builder.Layers.Label')}>
      <header className="ab-panel-head">
        <LayersIcon size={14} aria-hidden /> {t('Builder.Layers.Title')}
        <span className="ab-count">{nodes.length}</span>
      </header>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: delegates the right click to the tree row under the pointer */}
      <div
        className="ab-scroll ab-layers"
        data-testid="layers"
        onContextMenu={(e) => {
          const id = (e.target as HTMLElement).closest<HTMLElement>('[data-tree-id]')?.dataset
            .treeId;
          if (!id) return;
          e.preventDefault();
          useBuilder.getState().select(id);
          onMenu(id, e.clientX, e.clientY);
        }}
      >
        {nodes.length === 0 ? (
          <p className="ab-muted">{t('Builder.Layers.Page.Empty')}</p>
        ) : (
          <Tree
            variant="layers"
            nodes={nodes}
            selectedId={selected}
            onSelect={(id, e) => {
              const st = useBuilder.getState();
              if (e && (e.shiftKey || e.ctrlKey || e.metaKey)) st.toggleSelect(id);
              else st.select(id);
            }}
            onRename={(id, value) => useBuilder.getState().patchNode(id, { name: value })}
            onChange={(next) => {
              const root = rebuild(next, project.root);
              if (root) useBuilder.getState().commit({ ...project, root }, undefined);
            }}
          />
        )}
      </div>
    </section>
  );
}
