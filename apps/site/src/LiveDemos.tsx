/**
 * LiveDemos.tsx: working mini-apps that put APDS next to a lookalike of another design system.
 *
 * Where it lives: apps/site/src, a section of the Comparisons page.
 * Problem: a claim like "our menu feels the same" is easy to doubt. Readers want to click the real
 * thing and see the other one in the same place.
 * What it does: shows a few common controls (menu, dialog, input, list with add, edit and delete)
 * built with APDS, each paired with a lookalike made in the other system's style. The pairs use
 * Pair.tsx, so the layout and the labels stay consistent.
 * Gotcha: the lookalikes are approximations for comparison, not copies of the other library.
 */
import { Button, Dialog, Dropdown, Input, Slider } from '@apds/ui';
import { Copy, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pair as BasePair } from './demos/Pair';
import './shadcn-look.css';

function Pair({ title, apds, shadcn }: { title: string; apds: ReactNode; shadcn: ReactNode }) {
  return <BasePair title={title} apds={apds} other={shadcn} name="shadcn/ui" themeClass="sh" />;
}

function ShMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="sh-menu" ref={root}>
      <button
        type="button"
        className="sh-btn"
        data-v="outline"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Actions
      </button>
      {open ? (
        <div className="sh-menu-list" role="menu">
          {['Edit', 'Duplicate', 'Delete'].map((l) => (
            <button key={l} type="button" role="menuitem" onClick={() => setOpen(false)}>
              {l}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ShDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="sh-btn"
        data-v="outline"
        onClick={() => ref.current?.showModal()}
      >
        Open dialog
      </button>
      <dialog ref={ref} className="sh-dialog sh" aria-label="Delete project">
        <h3>Delete project?</h3>
        <p>This cannot be undone.</p>
        <div className="sh-dialog-foot">
          <button
            type="button"
            className="sh-btn"
            data-v="outline"
            onClick={() => ref.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="sh-btn"
            data-v="destructive"
            onClick={() => ref.current?.close()}
          >
            Delete
          </button>
        </div>
      </dialog>
    </>
  );
}

export function LiveDemos() {
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(40);
  const [b, setB] = useState(40);
  return (
    <>
      <h2 className="mb-1 mt-9 text-xl font-semibold">Side by side, live</h2>
      <p className="m-0 mb-4 text-sm text-mute">
        Left is the real APDS component. Right is shadcn/ui's default look, recreated here with the
        same sizes and colours: not the real package.
      </p>

      <Pair
        title="Button"
        apds={
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<Save className="size-4" />}>
              Save
            </Button>
            <Button variant="secondary" icon={<Copy className="size-4" />}>
              Copy
            </Button>
            <Button variant="ghost" icon={<Pencil className="size-4" />}>
              Edit
            </Button>
            <Button variant="danger" icon={<Trash2 className="size-4" />}>
              Delete
            </Button>
          </div>
        }
        shadcn={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="sh-btn">
              Save
            </button>
            <button type="button" className="sh-btn" data-v="secondary">
              Copy
            </button>
            <button type="button" className="sh-btn" data-v="ghost">
              Edit
            </button>
            <button type="button" className="sh-btn" data-v="destructive">
              Delete
            </button>
          </div>
        }
      />

      <Pair
        title="Text field"
        apds={
          <Input
            label="Project name"
            placeholder="Roof repair"
            icon={<Pencil className="size-4" />}
          />
        }
        shadcn={
          <div>
            <label className="sh-label" htmlFor="sh-name">
              Project name
            </label>
            <input id="sh-name" className="sh-input" placeholder="Roof repair" />
          </div>
        }
      />

      <Pair
        title="Menu"
        apds={
          <Dropdown
            label="Actions"
            icon={<Plus className="size-4" />}
            items={[
              {
                id: 'edit',
                label: 'Edit',
                icon: <Pencil className="size-4" />,
                onSelect: () => {},
              },
              {
                id: 'dup',
                label: 'Duplicate',
                icon: <Copy className="size-4" />,
                onSelect: () => {},
              },
              {
                id: 'del',
                label: 'Delete',
                icon: <Trash2 className="size-4" />,
                danger: true,
                onSelect: () => {},
              },
            ]}
          />
        }
        shadcn={<ShMenu />}
      />

      <Pair
        title="Popup"
        apds={
          <>
            <Button icon={<Trash2 className="size-4" />} onClick={() => setOpen(true)}>
              Open dialog
            </Button>
            <Dialog
              open={open}
              onClose={() => setOpen(false)}
              title="Delete project?"
              footer={
                <>
                  <Button onClick={() => setOpen(false)}>Cancel</Button>
                  <Button
                    variant="danger"
                    icon={<Trash2 className="size-4" />}
                    onClick={() => setOpen(false)}
                  >
                    Delete
                  </Button>
                </>
              }
            >
              <p className="m-0">This cannot be undone.</p>
            </Dialog>
          </>
        }
        shadcn={<ShDialog />}
      />

      <Pair
        title="Slider"
        apds={<Slider label="Volume" value={a} onChange={setA} format={(v) => `${v} %`} />}
        shadcn={
          <div>
            <label className="sh-label" htmlFor="sh-vol">
              Volume: {b} %
            </label>
            <input
              id="sh-vol"
              className="sh-slider"
              type="range"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </div>
        }
      />
    </>
  );
}
