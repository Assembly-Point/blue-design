/**
 * demos.tsx: small working examples of each command control, used by the gallery
 *
 * Context: a design option is only useful if the team can try it. Each variant in variants.ts needs
 * a live example to render, so that a reviewer can click the context menu, open the palette or undo
 * a change before voting. This file builds those examples from a fake set of commands (new, copy,
 * cut, paste, theme and so on), each one held in its own small command registry.
 * What it implements: DemoContextMenu, DemoPalette, DemoHistory and DemoShortcuts each render one
 * control with the sample commands, and accept the variant kind they should show (for example
 * floating or sheet). They are demos only: the actions change example state and never touch app data.
 * Gotcha: the examples exist so the gallery can show each option, and they are not meant as app code.
 */
import {
  Clipboard,
  Copy,
  FilePlus,
  FolderOpen,
  Keyboard,
  Languages,
  Moon,
  Palette,
  Pencil,
  Scissors,
  Search,
  Settings,
  Slash,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FloatingMenu, KebabMenu, SheetMenu, useContextMenu } from '../ContextMenu';
import {
  DiffView,
  ScrubHistoryPanel,
  SplitHistoryPanel,
  TimelineHistoryPanel,
  UndoToolbar,
  useHistory,
} from '../HistoryUI';
import { useCommandsT } from '../i18n';
import {
  itemsFromRegistry,
  type MenuItem,
  menuFromRegistry,
  type PaletteMode,
  type PaletteSource,
} from '../logic';
import { type PaletteVariantId, SheetPalette, SpotlightPalette, TopBarPalette } from '../Palette';
import { createRegistry } from '../registry';
import { CheatSheet, RebindPanel, useCheatSheetKey } from '../ShortcutPanels';
import { createShortcutMap, installShortcuts } from '../shortcuts';
import { btnStyle, font, panelStyle, T } from '../tokens';

const noop = () => {};

/** One demo registry feeds the menus, the palette, the cheat-sheet and the rebind panel. */
export function makeDemoRegistry(log: (s: string) => void = noop) {
  const r = createRegistry();
  const mk = (
    id: string,
    fr: string,
    en: string,
    icon: typeof Copy,
    scope: string,
    shortcut?: string,
    danger = false,
  ) => ({
    id,
    label: { fr, en },
    icon,
    scope,
    shortcut,
    danger,
    run: () => log(en),
  });
  r.register(
    mk('file.new', 'Nouveau fichier', 'New file', FilePlus, 'global', 'mod+alt+n'),
    mk('file.open', 'Ouvrir…', 'Open…', FolderOpen, 'global', 'mod+o'),
    mk('edit.copy', 'Copier', 'Copy', Copy, 'editor', 'mod+c'),
    mk('edit.cut', 'Couper', 'Cut', Scissors, 'editor', 'mod+x'),
    mk('edit.paste', 'Coller', 'Paste', Clipboard, 'editor', 'mod+v'),
    mk('edit.rename', 'Renommer', 'Rename', Pencil, 'editor', 'f2'),
    mk('edit.delete', 'Supprimer', 'Delete', Trash2, 'editor', 'delete', true),
    mk('view.theme', 'Basculer le thème', 'Toggle theme', Moon, 'global', 'mod+shift+l'),
    mk('view.lang', 'Changer de langue', 'Switch language', Languages, 'global'),
    mk('app.settings', 'Réglages', 'Settings', Settings, 'global', 'mod+,'),
    mk('app.palette', 'Palette de couleurs', 'Color palette', Palette, 'global'),
  );
  return r;
}

const menuIds = (): Array<
  string | { id: string; label: string; icon: typeof Copy; children: string[] }
> => [
  'edit.copy',
  'edit.cut',
  'edit.paste',
  '-',
  'edit.rename',
  { id: 'more', label: 'More', icon: Slash, children: ['view.theme', 'view.lang', 'app.settings'] },
  '-',
  'edit.delete',
];

function useDemo() {
  const [last, setLast] = useState('');
  const registry = useMemo(() => makeDemoRegistry(setLast), []);
  const map = useMemo(() => createShortcutMap(registry, null), [registry]);
  useEffect(() => installShortcuts(registry, map), [registry, map]);
  return { registry, map, last };
}

const Target = ({ children, ...rest }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    {...rest}
    // biome-ignore lint/a11y/noNoninteractiveTabindex: focus target so Esc has an opener to restore
    tabIndex={0}
    style={{
      ...font,
      ...panelStyle,
      padding: 24,
      minHeight: 120,
      display: 'grid',
      placeItems: 'center',
      color: T.mute,
      userSelect: 'none',
      WebkitTouchCallout: 'none',
    }}
  >
    {children}
  </div>
);

export function DemoContextMenu({ kind }: { kind: 'floating' | 'sheet' | 'kebab' }) {
  const t = useCommandsT();
  const { registry, map, last } = useDemo();
  const ctx = useContextMenu();
  const items: MenuItem[] = menuIds().length
    ? menuFromRegistry(registry, menuIds(), 'en', {}, (id) => map.get(id))
    : [];
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {kind === 'kebab' ? (
        <div
          style={{
            ...font,
            ...panelStyle,
            padding: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ flex: 1 }}>Project notes.md</span>
          <KebabMenu items={items} />
        </div>
      ) : (
        <Target {...ctx.props}>{t('Commands.Demo.ContextMenu.Target.Description')}</Target>
      )}
      {kind === 'floating' && (
        <FloatingMenu
          items={items}
          open={ctx.open}
          x={ctx.x}
          y={ctx.y}
          onClose={ctx.close}
          opener={ctx.opener}
        />
      )}
      {kind === 'sheet' && (
        <SheetMenu
          items={items}
          open={ctx.open}
          x={ctx.x}
          y={ctx.y}
          onClose={ctx.close}
          opener={ctx.opener}
        />
      )}
      <small style={{ ...font, color: T.mute }}>{last && `Ran: ${last}`}</small>
    </div>
  );
}

const modes: PaletteMode[] = [
  { id: 'go', prefix: '/', label: 'Pages', icon: FolderOpen },
  { id: 'find', prefix: '?', label: 'Find', icon: Search },
];

const pages: PaletteSource = {
  id: 'pages',
  label: 'Pages',
  mode: 'go',
  search: async (q) =>
    ['Home', 'Projects', 'Settings', 'Brand', 'Changelog']
      .filter((p) => p.toLowerCase().includes(q.toLowerCase()))
      .map((p) => ({
        id: `page:${p}`,
        label: p,
        icon: FolderOpen,
        hint: `/${p.toLowerCase()}`,
        run: noop,
      })),
};

const PALETTES = { spotlight: SpotlightPalette, topbar: TopBarPalette, sheet: SheetPalette };

export function DemoPalette({ variant }: { variant: PaletteVariantId }) {
  const { registry, map, last } = useDemo();
  const [open, setOpen] = useState(false);
  const Pal = PALETTES[variant];
  const items = itemsFromRegistry(registry, 'en', {}, (id) => map.get(id));
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', on, true);
    return () => document.removeEventListener('keydown', on, true);
  }, []);
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      <button type="button" style={btnStyle} onClick={() => setOpen(true)}>
        <Search size={16} aria-hidden /> Ctrl+K
      </button>
      <Pal
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        modes={modes}
        sources={[pages]}
        scopes={['global', 'editor']}
        aiFallback={async (q) => [
          { id: 'ai', label: `Try: search the docs for "${q}"`, icon: Search, run: noop },
        ]}
      />
      <small style={{ ...font, color: T.mute }}>{last && `Ran: ${last}`}</small>
    </div>
  );
}

export function DemoShortcuts({ kind }: { kind: 'rebind' | 'cheat' }) {
  const { registry, map } = useDemo();
  const [open, setOpen] = useCheatSheetKey();
  const t = useCommandsT();
  if (kind === 'rebind') return <RebindPanel registry={registry} map={map} />;
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      <button type="button" style={btnStyle} onClick={() => setOpen(true)}>
        <Keyboard size={14} aria-hidden />
        {t('Commands.Shortcuts.Title')}
      </button>
      <CheatSheet registry={registry} map={map} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

interface Doc {
  title: string;
  color: string;
  items: string[];
}

export function DemoHistory({ kind }: { kind: 'timeline' | 'split' | 'scrub' }) {
  const h = useHistory<Doc>({ title: 'Untitled', color: 'blue', items: [] });
  const Panel =
    kind === 'timeline'
      ? TimelineHistoryPanel
      : kind === 'split'
        ? SplitHistoryPanel
        : ScrubHistoryPanel;
  const colors = ['blue', 'green', 'red', 'gold'];
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <UndoToolbar h={h} />
        <button
          type="button"
          style={btnStyle}
          onClick={() =>
            h.set(
              { ...h.state, items: [...h.state.items, `Item ${h.state.items.length + 1}`] },
              'Add item',
            )
          }
        >
          <FilePlus size={16} aria-hidden /> Add
        </button>
        <button
          type="button"
          style={btnStyle}
          onClick={() =>
            h.set(
              {
                ...h.state,
                color: colors[(colors.indexOf(h.state.color) + 1) % colors.length] as string,
              },
              'Change color',
            )
          }
        >
          <Palette size={16} aria-hidden /> Color
        </button>
        <button
          type="button"
          style={btnStyle}
          onClick={() =>
            h.set(
              { ...h.state, title: `${h.state.title.replace(/ \d+$/, '')} ${h.entries.length}` },
              'Rename',
            )
          }
        >
          <Pencil size={16} aria-hidden /> Rename
        </button>
      </div>
      <Panel h={h} />
    </div>
  );
}

export { DiffView };
