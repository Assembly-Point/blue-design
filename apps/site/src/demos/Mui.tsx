/**
 * Mui.tsx: the Material UI (MUI) comparison demo, APDS controls set next to a lookalike in the MUI style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through Pair.
 * Problem: MUI is the most common React design system, so a fair comparison with it is the one
 * readers look for first. Showing the same controls side by side makes the differences concrete.
 * What it does: builds paired rows (buttons, inputs, sliders, dialogs, menus) with the MUI-styled CSS
 * and the shared Pair layout, APDS on the left and the lookalike on the right.
 * Gotcha: the MUI look is a stand-in written for this page. It is not MUI, so do not read it as MUI's behaviour.
 */
import { Button, Dialog, Dropdown, Input, Slider } from '@apds/ui';
import { Copy, Pencil, Save, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import './mui-look.css';
import { Pair as BasePair } from './Pair';

function Pair({
  title,
  apds,
  mui,
}: {
  title: string;
  apds: React.ReactNode;
  mui: React.ReactNode;
}) {
  return <BasePair title={title} apds={apds} other={mui} name="MUI" themeClass="mui" />;
}

function MuiMenu() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('');
  const id = useId();
  return (
    <div>
      <button
        type="button"
        className="mui-btn"
        data-v="outlined"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        Actions
      </button>
      {open && (
        // biome-ignore lint/a11y/useSemanticElements: ARIA menu pattern
        <div
          id={id}
          className="mui-paper"
          role="menu"
          tabIndex={-1}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          {['Edit', 'Duplicate', 'Delete'].map((label) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              className="mui-item"
              onClick={() => {
                setPicked(label);
                setOpen(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {picked && <p aria-live="polite">Picked: {picked}</p>}
    </div>
  );
}

function MuiDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button
        type="button"
        className="mui-btn"
        data-v="outlined"
        onClick={() => ref.current?.showModal()}
      >
        Open dialog
      </button>
      <dialog ref={ref} className="mui-dialog" aria-labelledby={titleId}>
        <h4 id={titleId}>Delete project?</h4>
        <p>This cannot be undone.</p>
        <div className="mui-actions">
          <button type="button" className="mui-btn" onClick={() => ref.current?.close()}>
            Cancel
          </button>
          <button type="button" className="mui-btn" onClick={() => ref.current?.close()}>
            Delete
          </button>
        </div>
      </dialog>
    </>
  );
}

function MuiSwitch() {
  const [on, setOn] = useState(true);
  return (
    <label className="flex items-center gap-1">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        className="mui-switch"
        onClick={() => setOn((v) => !v)}
      />
      Notifications
    </label>
  );
}

function MuiChips() {
  const [sel, setSel] = useState('Design');
  return (
    <div className="flex flex-wrap gap-2">
      {['Design', 'Code', 'Docs'].map((t) => (
        <button
          key={t}
          type="button"
          className="mui-chip"
          aria-pressed={sel === t}
          onClick={() => setSel(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function Mui() {
  const [dlg, setDlg] = useState(false);
  const [a, setA] = useState(40);
  const [b, setB] = useState(40);
  const [on, setOn] = useState(true);
  const [tag, setTag] = useState('Design');
  const nameId = useId();
  const volId = useId();
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold">MUI (Material UI)</h2>
      <p className="mt-0 mb-4 text-mute">
        MUI's default Material look, recreated with plain CSS: not the real package.
      </p>

      <Pair
        title="Buttons"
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
          </div>
        }
        mui={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="mui-btn" data-v="contained">
              Save
            </button>
            <button type="button" className="mui-btn" data-v="outlined">
              Copy
            </button>
            <button type="button" className="mui-btn">
              Edit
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
        mui={
          <label className="mui-field" htmlFor={nameId}>
            <input id={nameId} placeholder=" " />
            <span>Project name</span>
          </label>
        }
      />

      <Pair
        title="Menu"
        apds={
          <Dropdown
            label="Actions"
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
        mui={<MuiMenu />}
      />

      <Pair
        title="Dialog"
        apds={
          <>
            <Button icon={<Trash2 className="size-4" />} onClick={() => setDlg(true)}>
              Open dialog
            </Button>
            <Dialog
              open={dlg}
              onClose={() => setDlg(false)}
              title="Delete project?"
              footer={
                <>
                  <Button onClick={() => setDlg(false)}>Cancel</Button>
                  <Button
                    variant="danger"
                    icon={<Trash2 className="size-4" />}
                    onClick={() => setDlg(false)}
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
        mui={<MuiDialog />}
      />

      <Pair
        title="Slider"
        apds={<Slider label="Volume" value={a} onChange={setA} format={(v) => `${v} %`} />}
        mui={
          <div>
            <label htmlFor={volId}>Volume: {b} %</label>
            <input
              id={volId}
              className="mui-slider"
              type="range"
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
            />
          </div>
        }
      />

      <Pair
        title="Switch and chips"
        apds={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant={on ? 'primary' : 'secondary'}
              aria-pressed={on}
              onClick={() => setOn((v) => !v)}
            >
              Notifications: {on ? 'on' : 'off'}
            </Button>
            {['Design', 'Code', 'Docs'].map((t) => (
              <Button
                key={t}
                variant={tag === t ? 'primary' : 'secondary'}
                aria-pressed={tag === t}
                onClick={() => setTag(t)}
              >
                {t}
              </Button>
            ))}
          </div>
        }
        mui={
          <div className="flex flex-wrap items-center gap-3">
            <MuiSwitch />
            <MuiChips />
          </div>
        }
      />
    </div>
  );
}
