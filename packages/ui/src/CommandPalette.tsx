import { Search } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { cn } from './cn';
import { Dialog } from './Dialog';
import { fuzzySearch } from './fuzzy';

export interface Command {
  id: string;
  label: string;
  icon?: ReactNode;
  hint?: string;
  run: () => void;
}

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  const set = new Set(indices);
  return (
    <>
      {Array.from(text, (ch, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: characters have no identity
        <span key={i} className={set.has(i) ? 'font-bold text-acc' : undefined}>
          {ch}
        </span>
      ))}
    </>
  );
}

export interface CommandPaletteProps {
  commands: Command[];
  placeholder?: string;
}

/** Opens with Ctrl+K or Cmd+K. Fuzzy search over the command labels. */
export function CommandPalette({ commands, placeholder = 'Type a command' }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(
    () => fuzzySearch(commands, query, (c) => c.label).slice(0, 12),
    [commands, query],
  );

  const close = () => {
    setOpen(false);
    setQuery('');
    setActive(0);
  };
  const run = (c: Command) => {
    close();
    c.run();
  };

  return (
    <Dialog open={open} onClose={close} title="Command palette">
      <div className="flex items-center gap-2 rounded-apds-sm border border-line bg-bg px-2.5 focus-within:border-acc">
        <Search className="size-4 text-mute" aria-hidden />
        <input
          // biome-ignore lint/a11y/noAutofocus: a palette exists to be typed in at once
          autoFocus
          value={query}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === 'Enter') {
              const r = results[active];
              if (r) run(r.item);
            }
          }}
          className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-fg outline-none placeholder:text-mute"
        />
      </div>
      <ul className="m-0 mt-2 max-h-72 list-none overflow-auto p-0" role="listbox">
        {results.length === 0 && <li className="px-2 py-3 text-sm text-mute">No match</li>}
        {results.map((r, i) => (
          <li key={r.item.id} role="option" aria-selected={i === active}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => run(r.item)}
              className={cn(
                'flex w-full cursor-pointer items-center gap-2 rounded-apds-sm border-0 bg-transparent px-2.5 py-2 text-left text-sm text-fg',
                i === active && 'bg-fg/10',
              )}
            >
              {r.item.icon}
              <span className="flex-1">
                <Highlight text={r.item.label} indices={r.indices} />
              </span>
              {r.item.hint && <span className="text-xs text-mute">{r.item.hint}</span>}
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
