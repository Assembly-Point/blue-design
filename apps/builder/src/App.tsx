/**
 * App.tsx: the root screen of the Blue Design Builder, the drag-and-drop page editor.
 *
 * Where it lives: apps/builder/src, mounted by main.tsx at /design/builder/ (a standalone Vite app).
 * Problem: a designer builds a page from Blue Design elements and components without writing code, so one
 * component has to wire the panels together without each panel knowing about the others.
 * What it does: lays out Toolbar, Layers, Palette, Canvas and Inspector, shows the right-click
 * ContextMenu and an Info dialog, and listens to the keyboard shortcuts listed in SHORTCUTS.
 * Gotcha: shortcuts are skipped while focus is in an input, textarea, select or contenteditable,
 * so typing a value never triggers an edit. Keep SHORTCUTS in step with the help dialog.
 */

import { BuildBanner } from '@blue-design/shell';
import { Footer, SplitPane } from '@blue-design/ui';
import { Box, Info, Layers as LayersIcon, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Canvas } from './Canvas';
import { ContextMenu, type MenuState } from './ContextMenu';
import { type MsgKey, useT } from './catalog';
import { downloadHtml } from './export';
import { Inspector } from './Inspector';
import { Layers } from './Layers';
import type { BNode } from './model';
import { Palette } from './Palette';
import { loadProject, saveProject } from './persist';
import { openPreview } from './preview';
import { useBuilder } from './store';
import { TemplatePicker } from './TemplatePicker';
import { Toolbar } from './Toolbar';
import { skinAttrs } from './tokens';
import { PHONE_QUERY, useMedia } from './useMedia';
import { useModalFocus } from './useModalFocus';

/** Fills the body and gives the panes a height to scroll in. */
const SPLIT = 'h-full md:[grid-template-rows:minmax(0,1fr)]';

export const SHORTCUTS: [string, MsgKey][] = [
  ['Ctrl+Z', 'Builder.Shortcuts.Undo.Label'],
  ['Ctrl+Shift+Z or Ctrl+Y', 'Builder.Shortcuts.Redo.Label'],
  ['Delete or Backspace', 'Builder.Shortcuts.DeleteSelection.Label'],
  ['Ctrl+D', 'Builder.Shortcuts.Duplicate.Label'],
  ['Ctrl+C, Ctrl+X, Ctrl+V', 'Builder.Shortcuts.CopyPaste.Label'],
  ['Ctrl+G', 'Builder.Shortcuts.WrapStack.Label'],
  ['Ctrl+A', 'Builder.Shortcuts.SelectFirst.Label'],
  ['Shift+click or Ctrl+click', 'Builder.Shortcuts.MultiSelect.Label'],
  ['Tab, Shift+Tab', 'Builder.Shortcuts.SelectNext.Label'],
  ['Arrow keys', 'Builder.Shortcuts.Nudge.Label'],
  ['Ctrl+wheel or pinch', 'Builder.Shortcuts.Zoom.Label'],
  ['Ctrl+= , Ctrl+- , Ctrl+0, Ctrl+1', 'Builder.Shortcuts.ZoomKeys.Label'],
  ['Space+drag or middle button', 'Builder.Shortcuts.Pan.Label'],
  ['Drag a handle', 'Builder.Shortcuts.Resize.Label'],
  ['[ and ]', 'Builder.Shortcuts.Order.Label'],
  ['Escape', 'Builder.Shortcuts.Deselect.Label'],
  ['Ctrl+E', 'Builder.Shortcuts.ExportHtml.Label'],
  ['Ctrl+Shift+P', 'Builder.Shortcuts.Preview.Label'],
  ['Right click', 'Builder.Shortcuts.ContextMenu.Label'],
  ['?', 'Builder.Shortcuts.Help.Label'],
];

/** Key names that are words, not key codes, so they follow the language. */
const KEY_NAME: Record<string, MsgKey> = {
  'Arrow keys': 'Builder.Shortcuts.Arrows.Keys',
  'Right click': 'Builder.Shortcuts.RightClick.Keys',
};
const zoomEvent = (how: string) =>
  window.dispatchEvent(new CustomEvent('ab-zoom', { detail: how }));

const flat = (ns: BNode[]): BNode[] => ns.flatMap((n) => [n, ...flat(n.children)]);

function useShortcuts(onHelp: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]')) return;
      const st = useBuilder.getState();
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      const sel = st.selected;
      let handled = true;
      if (mod && k === 'z') (e.shiftKey ? st.redo : st.undo)();
      else if (mod && k === 'y') st.redo();
      else if (mod && k === 'd' && sel) st.duplicateSelection();
      else if (mod && k === 'c' && sel) st.copy(sel);
      else if (mod && (k === '=' || k === '+')) zoomEvent('in');
      else if (mod && (k === '-' || k === '_')) zoomEvent('out');
      else if (mod && k === '0') zoomEvent('reset');
      else if (mod && k === '1') zoomEvent('fit');
      else if (mod && k === 'x' && sel) st.cut(sel);
      else if (mod && k === 'v') st.paste();
      else if (mod && k === 'g' && sel) st.wrapInStack(sel);
      else if (mod && k === 'a') st.selectAll();
      else if (k === 'tab' && !mod) {
        const ids = flat(st.project.root).map((n) => n.id);
        const at = sel ? ids.indexOf(sel) : -1;
        const next = ids[(at + (e.shiftKey ? -1 : 1) + ids.length) % ids.length];
        if (!ids.length) handled = false;
        else st.select(next ?? null);
      } else if (mod && k === 'e') downloadHtml(st.project);
      else if (mod && e.shiftKey && k === 'p') openPreview();
      else if ((k === 'delete' || k === 'backspace') && sel) st.removeSelection();
      else if (k === 'escape') st.select(null);
      else if (k === '?') onHelp();
      else if (k === '[' && sel) st.shift(sel, -1);
      else if (k === ']' && sel) st.shift(sel, 1);
      else if (sel && k.startsWith('arrow')) {
        const d = e.shiftKey ? 8 : 1;
        st.nudgeSelection(
          k === 'arrowleft' ? -d : k === 'arrowright' ? d : 0,
          k === 'arrowup' ? -d : k === 'arrowdown' ? d : 0,
        );
      } else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onHelp]);
}

/** Loads the saved project once, then autosaves to IndexedDB on every change. */
function useAutosave() {
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ready = false;
    loadProject()
      .then((p) => {
        if (alive && p) useBuilder.getState().load(p);
      })
      .catch(() => useBuilder.getState().setSaved('error'))
      .finally(() => {
        ready = true;
      });
    const unsub = useBuilder.subscribe((s, prev) => {
      if (!ready || s.project === prev.project) return;
      s.setSaved('saving');
      clearTimeout(timer);
      timer = setTimeout(() => {
        saveProject(useBuilder.getState().project).then(
          () => useBuilder.getState().setSaved('saved'),
          () => useBuilder.getState().setSaved('error'),
        );
      }, 400);
    });
    return () => {
      alive = false;
      clearTimeout(timer);
      unsub();
    };
  }, []);
}

type SheetId = 'add' | 'layers' | 'props';
const SHEETS: { id: SheetId; Icon: typeof Box; label: MsgKey }[] = [
  { id: 'add', Icon: Box, label: 'Builder.Mobile.Add.Label' },
  { id: 'layers', Icon: LayersIcon, label: 'Builder.Mobile.Layers.Label' },
  { id: 'props', Icon: SlidersHorizontal, label: 'Builder.Mobile.Properties.Label' },
];

/**
 * The phone layout: the canvas comes first, and a bottom bar of three buttons opens the palette, the
 * layers and the properties one at a time as a sheet over the lower part of the screen.
 */
function PhonePanels({
  sheet,
  onSheet,
  onMenu,
}: {
  sheet: SheetId | null;
  onSheet: (s: SheetId | null) => void;
  onMenu: (id: string | null, x: number, y: number) => void;
}) {
  const t = useT();
  return (
    <>
      {sheet && (
        <div className="ab-sheet-backdrop" onPointerDown={() => onSheet(null)}>
          <div
            className="ab-sheet"
            role="dialog"
            aria-label={t(SHEETS.find((x) => x.id === sheet)?.label ?? 'Builder.Mobile.Add.Label')}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="ab-icon-btn ab-sheet-close"
              aria-label={t('Builder.Mobile.Close.Label')}
              onClick={() => onSheet(null)}
            >
              <X size={16} aria-hidden />
            </button>
            {sheet === 'add' && <Palette onAdded={() => onSheet(null)} />}
            {sheet === 'layers' && <Layers onMenu={onMenu} />}
            {sheet === 'props' && <Inspector />}
          </div>
        </div>
      )}
      <nav className="ab-phonebar" aria-label={t('Builder.Mobile.Bar.Label')}>
        {SHEETS.map(({ id, Icon, label }) => (
          <button
            type="button"
            key={id}
            aria-pressed={sheet === id}
            onClick={() => onSheet(sheet === id ? null : id)}
          >
            <Icon size={18} aria-hidden /> {t(label)}
          </button>
        ))}
      </nav>
    </>
  );
}

export function App() {
  const { project } = useBuilder();
  const phone = useMedia(PHONE_QUERY);
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [help, setHelp] = useState(false);
  const [templates, setTemplates] = useState(false);
  const notice = useBuilder((s) => s.notice);
  const setNotice = useBuilder((s) => s.say);
  const t = useT();
  const toggleHelp = useCallback(() => setHelp((h) => !h), []);
  const closeHelp = useCallback(() => setHelp(false), []);
  const helpRef = useModalFocus<HTMLDivElement>(help, closeHelp);
  const closeMenu = useCallback(() => setMenu(null), []);

  useShortcuts(toggleHelp);
  useAutosave();

  // The built CSS resolves every light/dark token on :root, so a data-mode on .ab-app alone leaves the colours
  // on the system theme. Menus and toasts render outside .ab-app and need it on <html> too.
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-mode', project.theme);
  }, [project.theme]);

  // A phone opens on the mobile frame: the desktop page would be shrunk to a thumbnail.
  useEffect(() => {
    if (phone) useBuilder.getState().setDevice('mobile');
    else setSheet(null);
  }, [phone]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice, setNotice]);

  return (
    <div
      className="ab-app"
      {...skinAttrs(project.theme, project.skin)}
      data-phone={phone ? '' : undefined}
    >
      <Toolbar onHelp={toggleHelp} onNotice={setNotice} onNewPage={() => setTemplates(true)} />
      <div className="ab-banner">
        <BuildBanner />
      </div>
      <div className="ab-body">
        {phone ? (
          <main className="ab-main">
            <Canvas onContextMenu={(id, x, y) => setMenu({ id, x, y })} />
          </main>
        ) : (
          <SplitPane
            id="builder-left"
            className={SPLIT}
            defaultSize={17}
            min={12}
            max={35}
            start={
              <aside className="ab-left">
                <Palette />
              </aside>
            }
            end={
              <SplitPane
                id="builder-right"
                className={SPLIT}
                defaultSize={72}
                min={40}
                max={85}
                start={
                  <main className="ab-main">
                    <Canvas onContextMenu={(id, x, y) => setMenu({ id, x, y })} />
                  </main>
                }
                end={
                  <aside className="ab-right">
                    <SplitPane
                      id="builder-right-rows"
                      direction="vertical"
                      className="h-full"
                      defaultSize={45}
                      min={15}
                      max={80}
                      start={<Layers onMenu={(id, x, y) => setMenu({ id, x, y })} />}
                      end={<Inspector />}
                    />
                  </aside>
                }
              />
            }
          />
        )}
      </div>
      {phone && (
        <PhonePanels
          sheet={sheet}
          onSheet={setSheet}
          onMenu={(id, x, y) => setMenu({ id, x, y })}
        />
      )}
      <Footer
        className="ab-footer"
        healthUrl="/design/api/health"
        commitUrl="https://github.com/Assembly-Point/apds/commit/"
      />
      {menu && <ContextMenu menu={menu} onClose={closeMenu} />}
      <TemplatePicker open={templates} onClose={() => setTemplates(false)} />
      {notice && (
        <div className="ab-notice" role="status">
          <Info size={14} aria-hidden /> {notice}
        </div>
      )}
      {help && (
        <div
          className="ab-modal"
          role="dialog"
          aria-modal="true"
          aria-label={t('Builder.Shortcuts.Dialog.Label')}
          onPointerDown={() => setHelp(false)}
        >
          <div ref={helpRef} className="ab-card" onPointerDown={(e) => e.stopPropagation()}>
            <header>
              <strong>{t('Builder.Shortcuts.Title')}</strong>
              <button
                type="button"
                className="ab-icon-btn"
                aria-label={t('Builder.Shortcuts.Close.Label')}
                onClick={() => setHelp(false)}
              >
                <X size={14} aria-hidden />
              </button>
            </header>
            <dl>
              {SHORTCUTS.map(([k, d]) => (
                <div key={k}>
                  <dt>
                    <kbd>{KEY_NAME[k] ? t(KEY_NAME[k]) : k}</kbd>
                  </dt>
                  <dd>{t(d)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
