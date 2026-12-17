/**
 * App.tsx: the whole Vetos page, where the designer reviews every component variant and decides.
 *
 * Where it lives: apps/vetos/src, mounted by main.tsx at /design/vetos/. It is the "Vetos" page
 * of the design system: each variant of each component can be kept, marked maybe, or vetoed.
 * Problem: a design system grows fast. Someone has to look at every variant, decide, and leave a
 * record that other people and agents can read later, without losing a decision on a bad connection.
 * What it does: shows four views (gallery, summary, decisions, changelog), a spotlight palette
 * (Ctrl+K), a side panel, and a cross-app questions panel. Decisions are stored through store.ts.
 * Gotcha: every choice (view, filter, language, frame) lives in the URL through url.ts, so a link
 * restores exactly what was on screen.
 */
import { type PaletteItem, SpotlightPalette } from '@apds/commands';
import { EconomyButton } from '@apds/adaptive';
import { Button, cn, Dialog, Footer, SidePanel, type SidePanelNode } from '@apds/ui';
import {
  collectVariants,
  componentsOf,
  progress,
  type RegisteredVariant,
  verdictForKey,
} from '@apds/variants';
import {
  Filter,
  Globe,
  History,
  Keyboard,
  Layers,
  LayoutGrid,
  ListChecks,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Changelog } from './Changelog';
import { CrossApp } from './CrossApp';
import { CROSS_QUESTIONS } from './crossQuestions';
import { type MessageKey, t } from './i18n';
import { Review } from './Review';
import { rowsFor, Summary } from './Summary';
import { SAMPLE_VARIANTS } from './sample';
import { useVetos } from './store';
import { SyncBadge, Toolbar } from './Toolbar';
import { useUrlState, type View } from './url';

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

const TABS: { view: View; label: MessageKey; icon: typeof LayoutGrid }[] = [
  { view: 'gallery', label: 'gallery', icon: LayoutGrid },
  { view: 'decisions', label: 'decisions', icon: ListChecks },
  { view: 'summary', label: 'summary', icon: Table2 },
  { view: 'changelog', label: 'changelog', icon: History },
];

export function App() {
  const [ui, set] = useUrlState();
  const [palette, setPalette] = useState(false);
  const [display, setDisplay] = useState(false);
  const [menu, setMenu] = useState(false);
  const drawer = useRef<HTMLElement>(null);
  // Window capture runs before the Ctrl+K listeners of the palette variants shown in the gallery,
  // so only this palette opens.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setPalette((o) => !o);
      }
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const wide = window.matchMedia('(min-width: 768px)');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    const onWide = () => wide.matches && setMenu(false);
    addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [menu]);
  const decisions = useVetos((s) => s.decisions);
  const sync = useVetos((s) => s.sync);
  const decide = useVetos((s) => s.decide);
  const pull = useVetos((s) => s.pull);

  const all = useMemo<RegisteredVariant[]>(() => {
    const found = collectVariants();
    return found.length ? found : SAMPLE_VARIANTS;
  }, []);
  // Components with one variant have nothing to compare: hidden unless asked for (ui.single).
  const pool = useMemo(() => {
    if (ui.single) return all;
    const count = new Map<string, number>();
    for (const v of all) count.set(v.component, (count.get(v.component) ?? 0) + 1);
    return all.filter((v) => (count.get(v.component) ?? 0) > 1);
  }, [all, ui.single]);
  const layers = useMemo(() => [...new Set(pool.map((v) => v.layer))], [pool]);
  const say = (k: MessageKey) => t(ui.lang, k);

  const shown = useMemo(
    () =>
      pool.filter(
        (v) =>
          (!ui.layer || v.layer === ui.layer) &&
          (!ui.component || v.component === ui.component) &&
          (!ui.undecided || !decisions[v.key]?.verdict),
      ),
    [pool, ui.layer, ui.component, ui.undecided, decisions],
  );
  const navIds = useMemo(
    () =>
      ui.view === 'gallery'
        ? shown.map((v) => v.key)
        : ui.view === 'decisions'
          ? CROSS_QUESTIONS.filter((q) => !ui.undecided || !decisions[q.id]?.verdict).map(
              (q) => q.id,
            )
          : [],
    [ui.view, ui.undecided, shown, decisions],
  );

  const bar = progress(
    rowsFor(pool).map((r) => r.id),
    decisions,
  );

  useEffect(() => void pull(), [pull]);
  useEffect(() => {
    document.documentElement.lang = ui.lang;
    document.title = `${say('title')} · ${say(ui.view as MessageKey)}`;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTyping(e.target)) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      const i = navIds.indexOf(ui.focus);
      const move = (to: number) => {
        const id = navIds[Math.max(0, Math.min(navIds.length - 1, to))];
        if (id) set({ focus: id });
        e.preventDefault();
      };
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') return move(i + 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') return move(i < 0 ? 0 : i - 1);
      if (!ui.focus) return;
      if (e.key.toLowerCase() === 'c') {
        const box = document.querySelector<HTMLTextAreaElement>(`[data-comment="${ui.focus}"]`);
        const more = box?.closest('details');
        if (more) more.open = true;
        box?.focus();
        return e.preventDefault();
      }
      const verdict = verdictForKey(e.key);
      const cross = ui.focus.startsWith('cross/');
      const ok =
        verdict &&
        (cross ? verdict === 'yes' || verdict === 'no' : verdict !== 'yes' && verdict !== 'no');
      if (ok) {
        decide(ui.focus, cross ? 'cross' : 'variant', verdict);
        // Move on to the next one that still needs an answer.
        const next = navIds.slice(i + 1).find((id) => !decisions[id]?.verdict);
        if (next) set({ focus: next });
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [navIds, ui.focus, decisions, set, decide]);

  const commands: PaletteItem[] = [
    ...TABS.map(({ view, label, icon: Icon }) => ({
      id: `view-${view}`,
      label: say(label),
      icon: Icon,
      run: () => set({ view }),
    })),
    {
      id: 'lang',
      label: ui.lang === 'fr' ? 'English' : 'Français',
      icon: Globe,
      run: () => set({ lang: ui.lang === 'fr' ? 'en' : 'fr' }),
    },
    ...(['light', 'dark', 'auto'] as const).map((mode) => ({
      id: `mode-${mode}`,
      label: `${say('mode')}: ${say(mode)}`,
      icon: mode === 'dark' ? Moon : Sun,
      run: () => set({ mode }),
    })),
    {
      id: 'undecided',
      label: say('undecided'),
      icon: Filter,
      run: () => set({ undecided: !ui.undecided }),
    },
    ...componentsOf(pool).map((c) => ({
      id: `c-${c}`,
      label: c,
      icon: Layers,
      run: () => set({ view: 'gallery', component: c }),
    })),
  ];

  const compCount = (c: string) => {
    const keys = all.filter((v) => v.component === c).map((v) => v.key);
    const p = progress(keys, decisions);
    return `${p.decided}/${p.total}`;
  };

  // Left panel: "All" then one section per layer holding its components. Leaf id -> component filter.
  const compOf: Record<string, string> = { all: '' };
  const sideNodes: SidePanelNode[] = [
    {
      id: 'all',
      label: say('allLayers'),
      icon: <LayoutGrid className="size-4 shrink-0" aria-hidden />,
    },
    ...layers.map((layer) => ({
      id: `layer/${layer}`,
      label: layer,
      icon: <Layers className="size-4 shrink-0" aria-hidden />,
      children: componentsOf(pool.filter((v) => v.layer === layer)).map((c) => {
        compOf[`${layer}/${c}`] = c;
        return {
          id: `${layer}/${c}`,
          label: c,
          icon: <LayoutGrid className="size-4 shrink-0" aria-hidden />,
        };
      }),
    })),
  ];

  return (
    <div className="v-app" data-chrome-lang={ui.lang}>
      <header className="v-top">
        {ui.view === 'gallery' && (
          <Button
            variant="ghost"
            className="v-menu"
            icon={menu ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            aria-label={menu ? say('menuClose') : say('menuOpen')}
            aria-expanded={menu}
            aria-controls="vetos-nav"
            onClick={() => setMenu((o) => !o)}
          />
        )}
        <h1>{say('title')}</h1>
        <nav className="v-tabs" aria-label="Views">
          {TABS.map(({ view, label, icon: Icon }) => (
            <Button
              key={view}
              variant="ghost"
              className="v-tab"
              icon={<Icon size={16} aria-hidden="true" />}
              aria-current={ui.view === view ? 'page' : undefined}
              onClick={() => set({ view })}
            >
              {say(label)}
            </Button>
          ))}
        </nav>
        <div
          className="v-progress"
          role="progressbar"
          aria-label={say('decided')}
          aria-valuemin={0}
          aria-valuemax={bar.total}
          aria-valuenow={bar.decided}
        >
          <div className="v-progress-bar">
            <div style={{ width: `${bar.percent}%` }} />
          </div>
          <span data-testid="progress-text">{`${bar.decided} / ${bar.total} ${say('decided')}`}</span>
        </div>
        <Button
          variant="ghost"
          icon={<SlidersHorizontal size={16} aria-hidden="true" />}
          onClick={() => setDisplay(true)}
        >
          {say('display')}
        </Button>
        <EconomyButton />
        <Button
          variant="ghost"
          icon={<Search size={16} aria-hidden="true" />}
          aria-label={say('commands')}
          title={say('commands')}
          onClick={() => setPalette(true)}
        />
        <SyncBadge sync={sync} lang={ui.lang} />
      </header>

      {ui.view === 'decisions' && (
        <div className="v-toolbar">
          <Button
            className="v-chip"
            icon={<Filter size={14} aria-hidden="true" />}
            aria-pressed={ui.undecided}
            onClick={() => set({ undecided: !ui.undecided })}
          >
            {say('undecided')}
          </Button>
        </div>
      )}

      {menu && ui.view === 'gallery' && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={say('menuClose')}
          className="fixed inset-0 z-10 cursor-default border-0 bg-black/50 md:hidden"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="v-body">
        {ui.view === 'gallery' ? (
          <>
            <SidePanel
              id="vetos"
              navId="vetos-nav"
              navRef={drawer}
              ariaLabel={say('components')}
              nodes={sideNodes}
              labels={{
                collapse: say('panelCollapse'),
                expand: say('panelExpand'),
                resize: say('panelResize'),
                customize: say('panelCustomize'),
                done: say('panelDone'),
                reset: say('panelReset'),
                hide: say('panelHide'),
                show: say('panelShow'),
                up: say('panelUp'),
                down: say('panelDown'),
              }}
              className={cn(
                'fixed inset-y-0 left-0 z-20 transition-transform',
                'md:sticky md:inset-y-auto md:top-14 md:z-auto md:h-[calc(100dvh-3.5rem)] md:translate-x-0 md:self-start',
                menu ? 'translate-x-0' : 'max-md:invisible -translate-x-full',
              )}
              renderLink={(n, { className, children }) => {
                const comp = compOf[n.id];
                const count = comp === undefined || comp === '' ? null : compCount(comp);
                const active = comp !== undefined && ui.component === comp;
                return (
                  <button
                    type="button"
                    className={cn(
                      className,
                      'w-full cursor-pointer border-0 bg-transparent text-left font-inherit',
                    )}
                    title={n.label}
                    aria-current={active ? 'true' : undefined}
                    data-status={active ? 'active' : undefined}
                    onClick={() => {
                      if (comp !== undefined) set({ component: comp });
                      setMenu(false);
                    }}
                  >
                    {children}
                    {count && <small className="ml-auto shrink-0 text-mute">{count}</small>}
                  </button>
                );
              }}
            />
            <main className="v-main">
              <Review shown={shown} ui={ui} set={set} />
            </main>
          </>
        ) : (
          <main className="v-main">
            {ui.view === 'decisions' && <CrossApp ui={ui} set={set} />}
            {ui.view === 'summary' && <Summary variants={all} ui={ui} />}
            {ui.view === 'changelog' && <Changelog lang={ui.lang} />}
          </main>
        )}
      </div>
      <Footer
        lang={ui.lang}
        healthUrl="/design/api/health"
        commitUrl="https://github.com/AldeRoberge/apds/commit/"
      />
      <Dialog
        open={display}
        onClose={() => setDisplay(false)}
        title={say('display')}
        className="v-display"
      >
        <Toolbar ui={ui} set={set} layers={layers} />
      </Dialog>
      <SpotlightPalette
        open={palette}
        onClose={() => setPalette(false)}
        items={commands}
        lang={ui.lang}
        placeholder={say('commandPlaceholder')}
      />
      <footer className="v-foot">
        <Keyboard size={14} aria-hidden="true" />
        {say('keys')}
      </footer>
    </div>
  );
}
