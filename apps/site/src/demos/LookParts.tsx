/**
 * LookParts.tsx: the shared lookalike menu, modal and switch used by the Ant Design and Chakra demos.
 *
 * Where it lives: apps/site/src/demos, imported by Antd.tsx and Chakra.tsx. It is the one place the
 * two lookalikes share their behaviour.
 * Problem: the two comparison pages need the same menus and dialogs, styled differently. Writing them
 * twice would let the behaviour drift apart and make the comparison unfair.
 * What it does: LookMenu is a dropdown that closes on an outside click. LookModal is a dialog with a
 * prefix-styled look. LookSwitch is a toggle. Each takes a CSS prefix (p) so the look is set by the page.
 * Gotcha: the BlueDesignModal export is the real Blue Design dialog, placed beside the lookalike, so it must keep
 * the same content as the lookalike modals.
 */
import { Button, Dialog } from '@blue-design/ui';
import { Check, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useComparisonT } from './catalog.comparisons';

/** Lookalike menu and modal shared by the Ant Design and Chakra demos; `p` is the CSS prefix. */
export function LookMenu({ p, label, items }: { p: string; label: string; items: string[] }) {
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
    <div className={`${p}-menu`} ref={root}>
      <button
        type="button"
        className={`${p}-btn`}
        data-v="outline"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open ? (
        <div className={`${p}-menu-list`} role="menu">
          {items.map((l) => (
            <button key={l} type="button" role="menuitem" onClick={() => setOpen(false)}>
              {l}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function LookModal({
  p,
  root,
  title,
  body,
  cancel,
  confirm,
  open: openLabel,
}: {
  p: string;
  root: string;
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  open: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`${p}-btn`} onClick={() => ref.current?.showModal()}>
        {openLabel}
      </button>
      <dialog ref={ref} className={`${p}-modal ${root}`} aria-label={title}>
        <h3>{title}</h3>
        <p>{body}</p>
        <div className={`${p}-modal-foot`}>
          <button
            type="button"
            className={`${p}-btn`}
            data-v="outline"
            onClick={() => ref.current?.close()}
          >
            {cancel}
          </button>
          <button
            type="button"
            className={`${p}-btn`}
            data-v="primary"
            onClick={() => ref.current?.close()}
          >
            {confirm}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function LookSwitch({ p, label }: { p: string; label: string }) {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={`${p}-switch`}
        onClick={() => setOn(!on)}
      />
      <span>{label}</span>
    </div>
  );
}

/** The real Blue Design dialog, same content as the lookalike modals. */
export function BlueDesignModal() {
  const t = useComparisonT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="secondary"
        icon={<Trash2 className="size-4" />}
        onClick={() => setOpen(true)}
      >
        {t('Site.Comparisons.Demo.Modal.Open.Action')}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('Site.Comparisons.Demo.Modal.Heading')}
        footer={
          <>
            <Button
              variant="secondary"
              icon={<Check className="size-4" />}
              onClick={() => setOpen(false)}
            >
              {t('Site.Comparisons.Demo.Modal.Cancel.Action')}
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="size-4" />}
              onClick={() => setOpen(false)}
            >
              {t('Site.Comparisons.Demo.Modal.Delete.Action')}
            </Button>
          </>
        }
      >
        {t('Site.Comparisons.Demo.Modal.Body')}
      </Dialog>
    </>
  );
}
