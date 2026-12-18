/**
 * Mui.tsx: the Material UI (MUI) comparison demo, Blue Design controls set next to a lookalike in the MUI style.
 *
 * Where it lives: apps/site/src/demos, shown in the Comparisons page through Pair.
 * Problem: MUI is the most common React design system, so a fair comparison with it is the one
 * readers look for first. Showing the same controls side by side makes the differences concrete.
 * What it does: builds paired rows (buttons, inputs, sliders, dialogs, menus) with the MUI-styled CSS
 * and the shared Pair layout, Blue Design on the left and the lookalike on the right.
 * Gotcha: the MUI look is a stand-in written for this page. It is not MUI, so do not read it as MUI's behaviour.
 */
import { Button, Dialog, Dropdown, Input, Slider } from '@blue-design/ui';
import { Copy, Pencil, Save, Trash2, Volume2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useComparisonT } from './catalog.comparisons';
import './mui-look.css';
import { Pair as BasePair } from './Pair';

/** Chip ids stay English (they are state keys); only the label is translated. */
const CHIPS = [
  { id: 'Design', label: 'Site.Comparisons.Demo.Chip.Design.Label' },
  { id: 'Code', label: 'Site.Comparisons.Demo.Chip.Code.Label' },
  { id: 'Docs', label: 'Site.Comparisons.Demo.Chip.Docs.Label' },
] as const;

function Pair({
  title,
  blueDesign,
  mui,
}: {
  title: string;
  blueDesign: React.ReactNode;
  mui: React.ReactNode;
}) {
  return <BasePair title={title} blueDesign={blueDesign} other={mui} name="MUI" themeClass="mui" />;
}

function MuiMenu() {
  const t = useComparisonT();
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
        {t('Site.Comparisons.Demo.Actions.Label')}
      </button>
      {open && (
        <div
          id={id}
          className="mui-paper"
          role="menu"
          tabIndex={-1}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          {[
            { id: 'Edit', label: t('Site.Comparisons.Demo.Item.Edit.Label') },
            { id: 'Duplicate', label: t('Site.Comparisons.Demo.Item.Duplicate.Label') },
            { id: 'Delete', label: t('Site.Comparisons.Demo.Item.Delete.Label') },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="mui-item"
              onClick={() => {
                setPicked(item.label);
                setOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
      {picked && (
        <p aria-live="polite">{t('Site.Comparisons.Demo.Picked.Status', { label: picked })}</p>
      )}
    </div>
  );
}

function MuiDialog() {
  const t = useComparisonT();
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
        {t('Site.Comparisons.Demo.Modal.Open.Action')}
      </button>
      <dialog ref={ref} className="mui-dialog" aria-labelledby={titleId}>
        <h4 id={titleId}>{t('Site.Comparisons.Demo.Modal.Heading')}</h4>
        <p>{t('Site.Comparisons.Demo.Modal.Body')}</p>
        <div className="mui-actions">
          <button type="button" className="mui-btn" onClick={() => ref.current?.close()}>
            {t('Site.Comparisons.Demo.Modal.Cancel.Action')}
          </button>
          <button type="button" className="mui-btn" onClick={() => ref.current?.close()}>
            {t('Site.Comparisons.Demo.Modal.Delete.Action')}
          </button>
        </div>
      </dialog>
    </>
  );
}

function MuiSwitch() {
  const t = useComparisonT();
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
      {t('Site.Comparisons.Demo.Notifications.Label')}
    </label>
  );
}

function MuiChips() {
  const t = useComparisonT();
  const [sel, setSel] = useState('Design');
  return (
    <div className="flex flex-wrap gap-2">
      {CHIPS.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className="mui-chip"
          aria-pressed={sel === chip.id}
          onClick={() => setSel(chip.id)}
        >
          {t(chip.label)}
        </button>
      ))}
    </div>
  );
}

export function Mui() {
  const t = useComparisonT();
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
      <p className="mt-0 mb-4 text-mute">{t('Site.Comparisons.Look.Note')}</p>

      <Pair
        title={t('Site.Comparisons.Demo.Buttons.Title')}
        blueDesign={
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<Save className="size-4" />}>
              {t('Site.Comparisons.Demo.Save.Action')}
            </Button>
            <Button variant="secondary" icon={<Copy className="size-4" />}>
              {t('Site.Comparisons.Demo.Copy.Action')}
            </Button>
            <Button variant="ghost" icon={<Pencil className="size-4" />}>
              {t('Site.Comparisons.Demo.Edit.Action')}
            </Button>
          </div>
        }
        mui={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="mui-btn" data-v="contained">
              {t('Site.Comparisons.Demo.Save.Action')}
            </button>
            <button type="button" className="mui-btn" data-v="outlined">
              {t('Site.Comparisons.Demo.Copy.Action')}
            </button>
            <button type="button" className="mui-btn">
              {t('Site.Comparisons.Demo.Edit.Action')}
            </button>
          </div>
        }
      />

      <Pair
        title={t('Site.Comparisons.Demo.TextField.Title')}
        blueDesign={
          <Input
            label={t('Site.Comparisons.Demo.ProjectName.Label')}
            placeholder={t('Site.Comparisons.Demo.ProjectName.Placeholder')}
            icon={<Pencil className="size-4" />}
          />
        }
        mui={
          <label className="mui-field" htmlFor={nameId}>
            <input id={nameId} placeholder=" " />
            <span>{t('Site.Comparisons.Demo.ProjectName.Label')}</span>
          </label>
        }
      />

      <Pair
        title={t('Site.Comparisons.Demo.Menu.Title')}
        blueDesign={
          <Dropdown
            label={t('Site.Comparisons.Demo.Actions.Label')}
            items={[
              {
                id: 'edit',
                label: t('Site.Comparisons.Demo.Item.Edit.Label'),
                icon: <Pencil className="size-4" />,
                onSelect: () => {},
              },
              {
                id: 'dup',
                label: t('Site.Comparisons.Demo.Item.Duplicate.Label'),
                icon: <Copy className="size-4" />,
                onSelect: () => {},
              },
              {
                id: 'del',
                label: t('Site.Comparisons.Demo.Item.Delete.Label'),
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
        title={t('Site.Comparisons.Demo.Dialog.Title')}
        blueDesign={
          <>
            <Button icon={<Trash2 className="size-4" />} onClick={() => setDlg(true)}>
              {t('Site.Comparisons.Demo.Modal.Open.Action')}
            </Button>
            <Dialog
              open={dlg}
              onClose={() => setDlg(false)}
              title={t('Site.Comparisons.Demo.Modal.Heading')}
              footer={
                <>
                  <Button onClick={() => setDlg(false)}>
                    {t('Site.Comparisons.Demo.Modal.Cancel.Action')}
                  </Button>
                  <Button
                    variant="danger"
                    icon={<Trash2 className="size-4" />}
                    onClick={() => setDlg(false)}
                  >
                    {t('Site.Comparisons.Demo.Modal.Delete.Action')}
                  </Button>
                </>
              }
            >
              <p className="m-0">{t('Site.Comparisons.Demo.Modal.Body')}</p>
            </Dialog>
          </>
        }
        mui={<MuiDialog />}
      />

      <Pair
        title={t('Site.Comparisons.Demo.Slider.Plain.Title')}
        blueDesign={
          <Slider
            icon={<Volume2 className="size-4" />}
            label={t('Site.Comparisons.Demo.Volume.Label')}
            value={a}
            onChange={setA}
            format={(v) => t('Site.Comparisons.Demo.Percent.Value', { n: v })}
          />
        }
        mui={
          <div>
            <label htmlFor={volId}>{t('Site.Comparisons.Demo.Volume.Value', { n: b })}</label>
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
        title={t('Site.Comparisons.Demo.Switch.Chips.Title')}
        blueDesign={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant={on ? 'primary' : 'secondary'}
              aria-pressed={on}
              onClick={() => setOn((v) => !v)}
            >
              {t('Site.Comparisons.Demo.Notifications.Status', {
                state: on
                  ? t('Site.Comparisons.Demo.Notifications.On.Label')
                  : t('Site.Comparisons.Demo.Notifications.Off.Label'),
              })}
            </Button>
            {CHIPS.map((chip) => (
              <Button
                key={chip.id}
                variant={tag === chip.id ? 'primary' : 'secondary'}
                aria-pressed={tag === chip.id}
                onClick={() => setTag(chip.id)}
              >
                {t(chip.label)}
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
