/**
 * LiveDemos.tsx: working mini-apps that put Blue Design next to a lookalike of another design system.
 *
 * Where it lives: apps/site/src, a section of the Comparisons page.
 * Problem: a claim like "our menu feels the same" is easy to doubt. Readers want to click the real
 * thing and see the other one in the same place.
 * What it does: shows a few common controls (menu, dialog, input, list with add, edit and delete)
 * built with Blue Design, each paired with a lookalike made in the other system's style. The pairs use
 * Pair.tsx, so the layout and the labels stay consistent.
 * Gotcha: the lookalikes are approximations for comparison, not copies of the other library.
 */
import { Button, Dialog, Dropdown, Input, Slider, VolumeIcon } from '@blue-design/ui';
import { CloudSun, Copy, Droplets, Pencil, Scissors, Sprout, Trash2, Wheat, X } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useLiveT } from './catalog.live';
import { Pair as BasePair } from './demos/Pair';
import { Ds } from './farm/xray';
import './shadcn-look.css';

function Pair({
  title,
  blueDesign,
  shadcn,
}: {
  title: string;
  blueDesign: ReactNode;
  shadcn: ReactNode;
}) {
  return (
    <BasePair
      title={title}
      blueDesign={blueDesign}
      other={shadcn}
      name="shadcn/ui"
      themeClass="sh"
    />
  );
}

const MENU_KEYS = [
  'Site.Live.Menu.Edit.Label',
  'Site.Live.Menu.Duplicate.Label',
  'Site.Live.Menu.Delete.Label',
] as const;

function ShMenu() {
  const t = useLiveT();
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
        {t('Site.Live.Menu.Action')}
      </button>
      {open ? (
        <div className="sh-menu-list" role="menu">
          {MENU_KEYS.map((k) => (
            <button key={k} type="button" role="menuitem" onClick={() => setOpen(false)}>
              {t(k)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ShDialog() {
  const t = useLiveT();
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="sh-btn"
        data-v="outline"
        onClick={() => ref.current?.showModal()}
      >
        {t('Site.Live.Popup.Open.Action')}
      </button>
      <dialog ref={ref} className="sh-dialog sh" aria-label={t('Site.Live.Dialog.Label')}>
        <h3>{t('Site.Live.Dialog.Title')}</h3>
        <p>{t('Site.Live.Dialog.Description')}</p>
        <div className="sh-dialog-foot">
          <button
            type="button"
            className="sh-btn"
            data-v="outline"
            onClick={() => ref.current?.close()}
          >
            {t('Site.Live.Dialog.Cancel.Action')}
          </button>
          <button type="button" className="sh-btn" onClick={() => ref.current?.close()}>
            {t('Site.Live.Dialog.Delete.Action')}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function LiveDemos() {
  const t = useLiveT();
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(40);
  const [b, setB] = useState(40);
  return (
    <>
      <h2 className="mb-1 mt-9 text-xl font-semibold">{t('Site.Live.Intro.Title')}</h2>
      <p className="m-0 mb-4 text-sm text-mute">{t('Site.Live.Intro.Description')}</p>

      <Pair
        title={t('Site.Live.Button.Title')}
        blueDesign={
          <Ds name="Button">
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon={<Droplets className="size-4" />}>
                {t('Site.Live.Button.Save.Action')}
              </Button>
              <Button variant="secondary" icon={<CloudSun className="size-4" />}>
                {t('Site.Live.Button.Copy.Action')}
              </Button>
              <Button variant="ghost" icon={<Scissors className="size-4" />}>
                {t('Site.Live.Button.Edit.Action')}
              </Button>
              <Button variant="danger" icon={<Trash2 className="size-4" />}>
                {t('Site.Live.Button.Delete.Action')}
              </Button>
            </div>
          </Ds>
        }
        shadcn={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="sh-btn">
              {t('Site.Live.Button.Save.Action')}
            </button>
            <button type="button" className="sh-btn" data-v="secondary">
              {t('Site.Live.Button.Copy.Action')}
            </button>
            <button type="button" className="sh-btn" data-v="ghost">
              {t('Site.Live.Button.Edit.Action')}
            </button>
            <button type="button" className="sh-btn" data-v="destructive">
              {t('Site.Live.Button.Delete.Action')}
            </button>
          </div>
        }
      />

      <Pair
        title={t('Site.Live.TextField.Title')}
        blueDesign={
          <Ds name="Input">
            <Input
              label={t('Site.Live.TextField.Label')}
              placeholder={t('Site.Live.TextField.Placeholder')}
              icon={<Pencil className="size-4" />}
            />
          </Ds>
        }
        shadcn={
          <div>
            <label className="sh-label" htmlFor="sh-name">
              {t('Site.Live.TextField.Label')}
            </label>
            <input
              id="sh-name"
              className="sh-input"
              placeholder={t('Site.Live.TextField.Placeholder')}
            />
          </div>
        }
      />

      <Pair
        title={t('Site.Live.Menu.Title')}
        blueDesign={
          <Ds name="Dropdown">
            <Dropdown
              label={t('Site.Live.Menu.Action')}
              icon={<Sprout className="size-4" />}
              items={[
                {
                  id: 'edit',
                  label: t('Site.Live.Menu.Edit.Label'),
                  icon: <Pencil className="size-4" />,
                  onSelect: () => {},
                },
                {
                  id: 'dup',
                  label: t('Site.Live.Menu.Duplicate.Label'),
                  icon: <Copy className="size-4" />,
                  onSelect: () => {},
                },
                {
                  id: 'del',
                  label: t('Site.Live.Menu.Delete.Label'),
                  icon: <Trash2 className="size-4" />,
                  danger: true,
                  onSelect: () => {},
                },
              ]}
            />
          </Ds>
        }
        shadcn={<ShMenu />}
      />

      <Pair
        title={t('Site.Live.Popup.Title')}
        blueDesign={
          <Ds name="Dialog">
            <Button icon={<Wheat className="size-4" />} onClick={() => setOpen(true)}>
              {t('Site.Live.Popup.Open.Action')}
            </Button>
            <Dialog
              open={open}
              onClose={() => setOpen(false)}
              title={t('Site.Live.Dialog.Title')}
              footer={
                <>
                  <Button icon={<X size={14} aria-hidden />} onClick={() => setOpen(false)}>
                    {t('Site.Live.Dialog.Cancel.Action')}
                  </Button>
                  <Button
                    variant="primary"
                    icon={<Wheat className="size-4" />}
                    onClick={() => setOpen(false)}
                  >
                    {t('Site.Live.Dialog.Delete.Action')}
                  </Button>
                </>
              }
            >
              <p className="m-0">{t('Site.Live.Dialog.Description')}</p>
            </Dialog>
          </Ds>
        }
        shadcn={<ShDialog />}
      />

      <Pair
        title={t('Site.Live.Slider.Title')}
        blueDesign={
          <Ds name="Slider">
            <Slider
              icon={<VolumeIcon value={a} />}
              label={t('Site.Live.Slider.Label')}
              value={a}
              onChange={setA}
              format={(v) => `${v} %`}
            />
          </Ds>
        }
        shadcn={
          <div>
            <label className="sh-label" htmlFor="sh-vol">
              {t('Site.Live.Slider.Value.Label', { v: b })}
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
