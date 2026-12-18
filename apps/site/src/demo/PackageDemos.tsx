/**
 * PackageDemos.tsx: live demos for pieces of the other packages, each working on the farm.
 *
 * Where it lives: apps/demo, each export is one Section of the Showcase. Covers Kbd and
 * HighlightText (commands), Legend and MarkerGlyph (charts), BatteryLeaf (adaptive), DebugLog
 * and the export and delete dialogs (shell). The delete demo only targets a throwaway key
 * prefix and never reloads the page, so it is safe to click through.
 */
import { BatteryLeaf } from '@blue-design/adaptive';
import { Legend, type LegendItem, MarkerGlyph } from '@blue-design/charts';
import { fuzzyMatch, HighlightText, Kbd } from '@blue-design/commands';
import { appLog, DebugLog, DeleteAllDialog, ExportAllDialog } from '@blue-design/shell';
import { Button, Input } from '@blue-design/ui';
import { Download, Info, OctagonAlert, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Ds } from '../farm/xray';
import { useShowcaseT } from './catalog.showcase';

const WORDS = [
  'Demo.Showcase.Shortcuts.Open.Label',
  'Demo.Showcase.Shortcuts.Rename.Label',
  'Demo.Showcase.Shortcuts.Irrigate.Label',
] as const;

export function KbdHighlightDemo() {
  const t = useShowcaseT();
  const [query, setQuery] = useState('rnm');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Ds name="Kbd">
        <div className="flex flex-wrap items-center gap-4">
          <Kbd combo="mod+k" />
          <Kbd combo="mod+shift+z" />
          <Kbd combo="alt+enter" />
        </div>
      </Ds>
      <Input
        label={t('Demo.Showcase.Shortcuts.Query.Label')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Ds name="HighlightText">
        <ul className="m-0 list-none p-0">
          {WORDS.map((key) => {
            const w = t(key);
            const m = fuzzyMatch(query, w);
            return (
              <li key={w} className={m ? '' : 'opacity-40'}>
                <HighlightText text={w} indices={m?.indices ?? []} />
              </li>
            );
          })}
        </ul>
      </Ds>
    </div>
  );
}

// Chart series take their colour from the theme tokens, so the legend follows skin and light/dark.
const SERIES = [
  { id: 'yield', key: 'Demo.Showcase.Legend.Yield.Label', color: 'var(--ap-accent)' },
  { id: 'moisture', key: 'Demo.Showcase.Legend.Moisture.Label', color: 'var(--ap-ok)' },
  { id: 'ph', key: 'Demo.Showcase.Legend.Ph.Label', color: 'var(--ap-warn)' },
] as const;

export function LegendDemo() {
  const t = useShowcaseT();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  return (
    <div className="flex flex-col gap-3">
      <Ds name="Legend">
        <Legend
          items={SERIES.map((s): LegendItem => ({ id: s.id, name: t(s.key), color: s.color }))}
          hidden={hidden}
          onToggle={(id) =>
            setHidden((h) => {
              const n = new Set(h);
              if (!n.delete(id)) n.add(id);
              return n;
            })
          }
        />
      </Ds>
      <div className="flex items-center gap-3 text-mute">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <MarkerGlyph key={i} index={i} color="currentColor" size={16} />
        ))}
        <BatteryLeaf size={20} aria-label={t('Demo.Showcase.Legend.Economy.Label')} />
      </div>
    </div>
  );
}

export function DebugLogDemo() {
  const t = useShowcaseT();
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          icon={<Info size={14} aria-hidden />}
          onClick={() => appLog.add('info', 'demo', t('Demo.Showcase.DebugLog.Info.Entry'))}
        >
          {t('Demo.Showcase.DebugLog.Info.Action')}
        </Button>
        <Button
          icon={<TriangleAlert size={14} aria-hidden />}
          onClick={() => appLog.add('warn', 'demo', t('Demo.Showcase.DebugLog.Warn.Entry'))}
        >
          {t('Demo.Showcase.DebugLog.Warn.Action')}
        </Button>
        <Button
          variant="danger"
          icon={<OctagonAlert size={14} aria-hidden />}
          onClick={() => appLog.add('error', 'demo', t('Demo.Showcase.DebugLog.Error.Entry'))}
        >
          {t('Demo.Showcase.DebugLog.Error.Action')}
        </Button>
      </div>
      <Ds name="DebugLog">
        <DebugLog context={{ app: 'demo' }} />
      </Ds>
    </div>
  );
}

const SOURCES = [
  { name: 'sample', read: () => ({ hello: 'world', at: new Date().toISOString() }) },
];
const TARGETS = { databases: [], localKeyPrefixes: ['apds-demo-throwaway-'] } as const;

export function DataDialogsDemo() {
  const t = useShowcaseT();
  const [open, setOpen] = useState<'export' | 'delete' | null>(null);
  return (
    <>
      <Button icon={<Download size={16} />} onClick={() => setOpen('export')}>
        {t('Demo.Showcase.DataDialogs.Export.Action')}
      </Button>
      <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => setOpen('delete')}>
        {t('Demo.Showcase.DataDialogs.Delete.Action')}
      </Button>
      <ExportAllDialog
        open={open === 'export'}
        onClose={() => setOpen(null)}
        app="demo"
        sources={SOURCES}
      />
      <DeleteAllDialog
        open={open === 'delete'}
        onClose={() => setOpen(null)}
        targets={TARGETS}
        reload={() => undefined}
      />
    </>
  );
}
