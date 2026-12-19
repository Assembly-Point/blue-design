/**
 * Palette.tsx: the list of every element and component a designer can add, grouped and searchable.
 *
 * Where it lives: apps/builder/src, the left column (a bottom sheet on a phone).
 * Problem: the builder must offer every Blue Design building block without knowing them in advance,
 * and 120 entries in one flat list are impossible to scan.
 * What it does: lists components from registry.ts in groups: the plain elements first, then one group
 * per package with a human name (Data, Feedback...). Each entry shows its component and variant
 * ("Context menu, floating"), an icon matching it, and a live picture on hover or focus. Search
 * matches the component, the variant, the package and the note. An entry is added by click (placed
 * in the selected container, or under the lowest block) or dragged onto the Canvas (TYPE_MIME).
 * Gotcha: the list comes from registryVersion and subscribeRegistry, so a package registered late
 * (see discoverPackages) still shows up without a page reload.
 */
import { Box, Search } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { TYPE_MIME } from './Canvas';
import { type MsgKey, useT } from './catalog';
import { PalettePreview, type PreviewTarget } from './PalettePreview';
import { iconFor, PACKAGE_ORDER } from './paletteIcons';
import { type ComponentDef, listComponents, registryVersion, subscribeRegistry } from './registry';
import { useBuilder } from './store';

/** Click adds into the selected container, or under the lowest block of the page. */
export function addFromPalette(type: string) {
  const st = useBuilder.getState();
  return st.add(type, st.selected, Number.MAX_SAFE_INTEGER);
}

interface Group {
  key: string;
  title: string;
  items: ComponentDef[];
}

/** The text a search is matched against: component, variant, package and note, lower case. */
export const searchText = (c: ComponentDef, pkgTitle: string) =>
  `${c.name} ${c.component ?? ''} ${c.variant ?? ''} ${pkgTitle} ${c.pkg ?? ''} ${c.note ?? ''}`.toLowerCase();

const orderOf = (pkg: string) => {
  const i = PACKAGE_ORDER.indexOf(pkg);
  return i < 0 ? PACKAGE_ORDER.length : i;
};

interface Props {
  /** Called after an entry is added by click, so a phone's bottom sheet can close. */
  onAdded?: () => void;
}

export function Palette({ onAdded }: Props) {
  useSyncExternalStore(subscribeRegistry, registryVersion);
  const [q, setQ] = useState('');
  const [preview, setPreview] = useState<PreviewTarget | null>(null);
  const t = useT();
  const query = q.trim().toLowerCase();

  const pkgTitle = (pkg: string): string => {
    const key = `Builder.Palette.Pkg.${pkg.charAt(0).toUpperCase()}${pkg.slice(1)}.Title`;
    const out = t(key as MsgKey);
    return out === key ? pkg : out;
  };

  const matching = listComponents().filter(
    (c) =>
      !query || searchText(c, c.layer === 'element' ? '' : pkgTitle(c.pkg ?? '')).includes(query),
  );
  const groups: Group[] = [];
  const elements = matching.filter((c) => c.layer === 'element');
  if (elements.length)
    groups.push({
      key: 'elements',
      title: t('Builder.Palette.Group.Elements.Title'),
      items: elements,
    });
  const pkgs = [...new Set(matching.filter((c) => c.layer !== 'element').map((c) => c.pkg ?? ''))];
  pkgs.sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));
  for (const pkg of pkgs) {
    const items = matching.filter((c) => c.layer !== 'element' && (c.pkg ?? '') === pkg);
    // Same component together, in the order the package lists its variants.
    const order = [...new Set(items.map((c) => c.component))];
    items.sort((a, b) => order.indexOf(a.component) - order.indexOf(b.component));
    groups.push({ key: pkg, title: pkgTitle(pkg), items });
  }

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
        {groups.map((g) => (
          <details key={g.key} open={!!query || g.key === 'elements'} className="ab-group">
            <summary>
              {g.title} <span className="ab-count">{g.items.length}</span>
            </summary>
            <div className="ab-items">
              {g.items.map((c) => {
                const Icon = iconFor(c);
                const show = (el: HTMLElement) =>
                  setPreview({ def: c, rect: el.getBoundingClientRect() });
                return (
                  <button
                    type="button"
                    key={c.id}
                    className="ab-item"
                    draggable
                    data-testid={`palette-${c.id}`}
                    onDragStart={(e) => {
                      setPreview(null);
                      e.dataTransfer.setData(TYPE_MIME, c.id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && show(e.currentTarget)}
                    onPointerLeave={() => setPreview(null)}
                    onFocus={(e) => show(e.currentTarget)}
                    onBlur={() => setPreview(null)}
                    onClick={() => {
                      setPreview(null);
                      if (addFromPalette(c.id)) onAdded?.();
                    }}
                  >
                    <Icon size={16} aria-hidden />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </details>
        ))}
        {groups.length === 0 && <p className="ab-muted">{t('Builder.Palette.Search.Empty')}</p>}
      </div>
      <PalettePreview target={preview} />
    </section>
  );
}
