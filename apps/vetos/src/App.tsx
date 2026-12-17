import { type PaletteItem, SpotlightPalette } from '@apds/commands';
import { Button, SplitPane } from '@apds/ui';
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
  Moon,
  Search,
  Sun,
  Table2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Changelog } from './Changelog';
import { CrossApp } from './CrossApp';
import { CROSS_QUESTIONS } from './crossQuestions';
import { type MessageKey, t } from './i18n';
import { rowsFor, Summary } from './Summary';
import { SAMPLE_VARIANTS } from './sample';
import { useVetos } from './store';
import { SyncBadge, Toolbar } from './Toolbar';
import { type UrlState, useUrlState, type View } from './url';
import { VariantCard } from './VariantCard';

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
  const decisions = useVetos((s) => s.decisions);
  const sync = useVetos((s) => s.sync);
  const decide = useVetos((s) => s.decide);
  const pull = useVetos((s) => s.pull);

  const all = useMemo<RegisteredVariant[]>(() => {
    const found = collectVariants();
    return found.length ? found : SAMPLE_VARIANTS;
  }, []);
  const layers = useMemo(() => [...new Set(all.map((v) => v.layer))], [all]);
  const say = (k: MessageKey) => t(ui.lang, k);

  const shown = useMemo(
    () =>
      all.filter(
        (v) =>
          (!ui.layer || v.layer === ui.layer) &&
          (!ui.component || v.component === ui.component) &&
          (!ui.undecided || !decisions[v.key]?.verdict),
      ),
    [all, ui.layer, ui.component, ui.undecided, decisions],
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
    rowsFor(all).map((r) => r.id),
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
        document.querySelector<HTMLTextAreaElement>(`[data-comment="${ui.focus}"]`)?.focus();
        return e.preventDefault();
      }
      const verdict = verdictForKey(e.key);
      const cross = ui.focus.startsWith('cross/');
      const ok =
        verdict &&
        (cross ? verdict === 'yes' || verdict === 'no' : verdict !== 'yes' && verdict !== 'no');
      if (ok) {
        decide(ui.focus, cross ? 'cross' : 'variant', verdict);
        // Move on so a run of keystrokes goes down the list.
        if (i >= 0 && i < navIds.length - 1 && ui.undecided === false)
          set({ focus: navIds[i + 1] ?? ui.focus });
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [navIds, ui.focus, ui.undecided, set, decide]);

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
    ...componentsOf(all).map((c) => ({
      id: `c-${c}`,
      label: c,
      icon: Layers,
      run: () => set({ view: 'gallery', component: c }),
    })),
  ];

  const grouped = componentsOf(shown).map((c) => ({
    c,
    list: shown.filter((v) => v.component === c),
  }));
  const compCount = (c: string) => {
    const keys = all.filter((v) => v.component === c).map((v) => v.key);
    const p = progress(keys, decisions);
    return `${p.decided}/${p.total}`;
  };

  return (
    <div className="v-app" data-chrome-lang={ui.lang}>
      <header className="v-top">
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
          icon={<Search size={16} aria-hidden="true" />}
          aria-label={say('commands')}
          title={say('commands')}
          onClick={() => setPalette(true)}
        />
        <SyncBadge sync={sync} lang={ui.lang} />
      </header>

      {ui.view === 'gallery' && <Toolbar ui={ui} set={set} layers={layers} />}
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

      <div className="v-body">
        {ui.view === 'gallery' ? (
          <SplitPane
            id="vetos-side"
            className="v-split"
            defaultSize={18}
            min={10}
            max={40}
            start={
              <aside className="v-side" aria-label={say('components')}>
                <Button
                  variant="ghost"
                  className="v-side-item"
                  icon={<LayoutGrid size={14} aria-hidden="true" />}
                  aria-current={ui.component === '' ? 'true' : undefined}
                  onClick={() => set({ component: '' })}
                >
                  {say('allLayers')}
                </Button>
                {componentsOf(all).map((c) => (
                  <Button
                    key={c}
                    variant="ghost"
                    className="v-side-item"
                    icon={<Layers size={14} aria-hidden="true" />}
                    aria-current={ui.component === c ? 'true' : undefined}
                    onClick={() => set({ component: c })}
                  >
                    <span>{c}</span>
                    <small>{compCount(c)}</small>
                  </Button>
                ))}
              </aside>
            }
            end={
              <main className="v-main">
                <>
                  {all.length === 0 && <p className="v-empty">{say('emptyBody')}</p>}
                  {all.length > 0 && shown.length === 0 && (
                    <p className="v-empty">{say('noMatch')}</p>
                  )}
                  {grouped.map(({ c, list }) => (
                    <section key={c} className="v-group" aria-label={c}>
                      <h2>{c}</h2>
                      <p className="v-how">{say(list.length > 1 ? 'howMany' : 'howOne')}</p>
                      <div className="v-grid">
                        {list.map((v, n) => (
                          <VariantCard
                            key={v.key}
                            letter={list.length > 1 ? String.fromCharCode(65 + n) : undefined}
                            variant={v}
                            ui={ui as UrlState}
                            focused={ui.focus === v.key}
                            onFocus={() => ui.focus !== v.key && set({ focus: v.key })}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </>
              </main>
            }
          />
        ) : (
          <main className="v-main">
            {ui.view === 'decisions' && <CrossApp ui={ui} set={set} />}
            {ui.view === 'summary' && <Summary variants={all} ui={ui} />}
            {ui.view === 'changelog' && <Changelog lang={ui.lang} />}
          </main>
        )}
      </div>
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
