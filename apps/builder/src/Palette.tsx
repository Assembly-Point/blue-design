/**
 * Palette.tsx: the left-hand list of every element and component a designer can add.
 *
 * Where it lives: apps/builder/src, under the Layers panel in the left column.
 * Problem: the builder must offer every Blue Design building block without knowing them in advance. New
 * packages should appear here just by registering a component.
 * What it does: lists components from registry.ts grouped by LAYERS (element, component, system)
 * and category. Each item can be clicked (addFromPalette adds it to the page) or dragged onto the
 * Canvas (TYPE_MIME carries its type id). The list re-renders when the registry changes.
 * Gotcha: the list comes from registryVersion and subscribeRegistry, so a package registered late
 * (see discoverPackages) still shows up without a page reload.
 */
import {
  Box,
  Image,
  LayoutGrid,
  type LucideIcon,
  MousePointerClick,
  Rows3,
  Search,
  Shapes,
  Square,
  TextCursorInput,
  Type,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { TYPE_MIME } from './Canvas';
import { type MsgKey, useT } from './catalog';
import { LAYERS, type Layer, listComponents, registryVersion, subscribeRegistry } from './registry';
import { useBuilder } from './store';

const ICONS: Record<string, LucideIcon> = {
  square: Square,
  type: Type,
  'mouse-pointer-click': MousePointerClick,
  'text-cursor-input': TextCursorInput,
  image: Image,
  'rows-3': Rows3,
  'layout-grid': LayoutGrid,
  shapes: Shapes,
};

const LAYER_LABEL: Record<Layer, MsgKey> = {
  element: 'Builder.Palette.Group.Elements.Title',
  component: 'Builder.Palette.Group.Components.Title',
  system: 'Builder.Palette.Group.Systems.Title',
};

/** Click adds into the selected container, or at the end of the page. */
export function addFromPalette(type: string) {
  const st = useBuilder.getState();
  st.add(type, st.selected, Number.MAX_SAFE_INTEGER);
}

export function Palette() {
  useSyncExternalStore(subscribeRegistry, registryVersion);
  const [q, setQ] = useState('');
  const t = useT();
  const query = q.trim().toLowerCase();
  const all = listComponents().filter(
    (c) => !query || `${c.name} ${c.category}`.toLowerCase().includes(query),
  );
  return (
    <section className="ab-panel" aria-label={t('Builder.Palette.Label')}>
      <header className="ab-panel-head">
        <Box size={14} aria-hidden /> {t('Builder.Palette.Title')}
      </header>
      <label className="ab-search">
        <Search size={14} aria-hidden />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('Builder.Palette.Search.Placeholder')}
          aria-label={t('Builder.Palette.Search.Label')}
        />
      </label>
      <div className="ab-scroll">
        {LAYERS.map((layer) => {
          const items = all.filter((c) => c.layer === layer);
          if (!items.length) return null;
          return (
            <details key={layer} open className="ab-group" data-layer={layer}>
              <summary>
                {t(LAYER_LABEL[layer])} <span className="ab-count">{items.length}</span>
              </summary>
              <div className="ab-items">
                {items.map((c) => {
                  const Icon = (c.icon && ICONS[c.icon]) || Box;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      className="ab-item"
                      draggable
                      data-testid={`palette-${c.id}`}
                      title={t('Builder.Palette.Item.Tooltip', {
                        name: c.name,
                        category: c.category,
                      })}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(TYPE_MIME, c.id);
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => addFromPalette(c.id)}
                    >
                      <Icon size={16} aria-hidden />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </details>
          );
        })}
        {all.length === 0 && <p className="ab-muted">{t('Builder.Palette.Search.Empty')}</p>}
      </div>
    </section>
  );
}
