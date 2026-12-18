/**
 * PackageDemos.tsx: live demos for pieces of the other packages that no demo showed yet.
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
import { useDemosT } from './catalog.demos';

const WORDS = ['Open the command palette', 'Rename the selected item', 'Toggle dark mode'];

export function KbdHighlightDemo() {
  const t = useDemosT();
  const [query, setQuery] = useState('rnm');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <Kbd combo="mod+k" />
        <Kbd combo="mod+shift+z" />
        <Kbd combo="alt+enter" />
      </div>
      <Input
        label={t('Demo.Package.Fuzzy.Query.Label')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="m-0 list-none p-0">
        {WORDS.map((w) => {
          const m = fuzzyMatch(query, w);
          return (
            <li key={w} className={m ? '' : 'opacity-40'}>
              <HighlightText text={w} indices={m?.indices ?? []} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SERIES: LegendItem[] = [
  { id: 'a', name: 'Visits', color: '#22d3ee' },
  { id: 'b', name: 'Signups', color: '#f472b6' },
  { id: 'c', name: 'Errors', color: '#facc15' },
];

export function LegendDemo() {
  const t = useDemosT();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  return (
    <div className="flex flex-col gap-3">
      <Legend
        items={SERIES}
        hidden={hidden}
        onToggle={(id) =>
          setHidden((h) => {
            const n = new Set(h);
            if (!n.delete(id)) n.add(id);
            return n;
          })
        }
      />
      <div className="flex items-center gap-3 text-mute">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <MarkerGlyph key={i} index={i} color="currentColor" size={16} />
        ))}
        <BatteryLeaf size={20} aria-label={t('Demo.Package.Economy.Icon.Label')} />
      </div>
    </div>
  );
}

export function DebugLogDemo() {
  const t = useDemosT();
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          icon={<Info size={14} aria-hidden />}
          onClick={() => appLog.add('info', 'demo', t('Demo.Package.Log.Info.Entry'))}
        >
          {t('Demo.Package.Log.Info.Action')}
        </Button>
        <Button
          icon={<TriangleAlert size={14} aria-hidden />}
          onClick={() => appLog.add('warn', 'demo', t('Demo.Package.Log.Warn.Entry'))}
        >
          {t('Demo.Package.Log.Warn.Action')}
        </Button>
        <Button
          variant="danger"
          icon={<OctagonAlert size={14} aria-hidden />}
          onClick={() => appLog.add('error', 'demo', t('Demo.Package.Log.Error.Entry'))}
        >
          {t('Demo.Package.Log.Error.Action')}
        </Button>
      </div>
      <DebugLog context={{ app: 'demo' }} />
    </div>
  );
}

const SOURCES = [
  { name: 'sample', read: () => ({ hello: 'world', at: new Date().toISOString() }) },
];
const TARGETS = { databases: [], localKeyPrefixes: ['apds-demo-throwaway-'] } as const;

export function DataDialogsDemo() {
  const t = useDemosT();
  const [open, setOpen] = useState<'export' | 'delete' | null>(null);
  return (
    <>
      <Button icon={<Download size={16} />} onClick={() => setOpen('export')}>
        {t('Demo.Package.Data.Export.Action')}
      </Button>
      <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => setOpen('delete')}>
        {t('Demo.Package.Data.Delete.Action')}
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
