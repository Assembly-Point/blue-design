import { announce, ConfirmSheet, ErrorBlock, Sheet } from '@blue-design/feedback';
import { Tabs } from '@blue-design/shell';
import { Button, Switch } from '@blue-design/ui';
import { AlertCircle, BarChart3, Bell, FileText, PanelRight, Trash2, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type ComparisonKey, useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';
import { ShadcnOverlays2 } from './ShadcnOverlays2';

const NAME = 'shadcn/ui';
const THEME = 'sh';

/** Opens and closes a native <dialog> from a boolean. */
function useDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return ref;
}

function SwitchDemo() {
  const t = useComparisonT();
  const [a, setA] = useState(true);
  const [b, setB] = useState(true);
  const airplane = t('Site.Comparisons.Demo.Airplane.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Switch.Plain.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <div className="flex items-center gap-3">
          <Switch label={airplane} checked={a} onChange={setA} />
          <span>{airplane}</span>
        </div>
      }
      other={
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={b}
            aria-label={airplane}
            className="sh-switch"
            onClick={() => setB(!b)}
          />
          <span>{airplane}</span>
        </div>
      }
    />
  );
}

const TAB_NAMES = {
  one: 'Site.Comparisons.Demo.Tab.Account.Label',
  two: 'Site.Comparisons.Demo.Tab.Password.Label',
  three: 'Site.Comparisons.Demo.Tab.Team.Label',
} as const satisfies Record<string, ComparisonKey>;
type TabId = keyof typeof TAB_NAMES;

function TabsDemo() {
  const t = useComparisonT();
  const [a, setA] = useState('one');
  const [b, setB] = useState<TabId>('one');
  const settings = t('Site.Comparisons.Demo.Settings.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Tabs.Plain.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <Tabs
          label={settings}
          active={a}
          onSelect={setA}
          tabs={[
            { id: 'one', label: t(TAB_NAMES.one), icon: <FileText size={16} /> },
            { id: 'two', label: t(TAB_NAMES.two), icon: <BarChart3 size={16} /> },
            { id: 'three', label: t(TAB_NAMES.three), icon: <Users size={16} /> },
          ]}
        />
      }
      other={
        <div>
          <div className="sh-tabs-list" role="tablist" aria-label={settings}>
            {(Object.keys(TAB_NAMES) as TabId[]).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={b === id}
                className="sh-tab"
                onClick={() => setB(id)}
              >
                {t(TAB_NAMES[id])}
              </button>
            ))}
          </div>
          <div className="sh-tab-panel" role="tabpanel">
            {t('Site.Comparisons.Demo.Tab.Panel.Title', { name: t(TAB_NAMES[b]) })}
          </div>
        </div>
      }
    />
  );
}

function ToastDemo() {
  const t = useComparisonT();
  const [shown, setShown] = useState(false);
  const created = t('Site.Comparisons.Demo.Toast.Created.Title');
  const when = t('Site.Comparisons.Demo.Toast.When.Label');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Toast.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <Button
          icon={<Bell className="size-4" />}
          onClick={() => announce({ level: 'success', title: created, body: when })}
        >
          {t('Site.Comparisons.Demo.Toast.Show.Action')}
        </Button>
      }
      other={
        <div className="grid gap-3">
          <button type="button" className="sh-btn" data-v="outline" onClick={() => setShown(true)}>
            {t('Site.Comparisons.Demo.Toast.Show.Action')}
          </button>
          {shown && (
            <div className="sh-toast" role="status">
              <div>
                <strong>{created}</strong>
                <span className="sh-mute">{when}</span>
              </div>
              <button
                type="button"
                className="sh-btn"
                data-v="outline"
                onClick={() => setShown(false)}
              >
                {t('Site.Comparisons.Demo.Undo.Action')}
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}

function AlertDemo() {
  const t = useComparisonT();
  const title = t('Site.Comparisons.Demo.Save.Failed.Title');
  const message = t('Site.Comparisons.Demo.Session.Expired.Message');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Alert.Block.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={<ErrorBlock title={title} error={new Error(message)} onRetry={() => undefined} />}
      other={
        <div className="sh-alert" role="alert">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          <div>
            <strong>{title}</strong>
            <p>{message}</p>
          </div>
        </div>
      }
    />
  );
}

function ConfirmDemo() {
  const t = useComparisonT();
  const [open, setOpen] = useState(false);
  const [shOpen, setShOpen] = useState(false);
  const dlg = useDialog(shOpen);
  const deleteAccount = t('Site.Comparisons.Demo.Account.Delete.Action');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Confirm.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <>
          <Button
            variant="danger"
            icon={<Trash2 className="size-4" />}
            onClick={() => setOpen(true)}
          >
            {deleteAccount}
          </Button>
          <ConfirmSheet
            open={open}
            title={t('Site.Comparisons.Demo.Account.Delete.Heading')}
            message={t('Site.Comparisons.Demo.Confirm.Message', {
              word: t('Site.Comparisons.Demo.Confirm.Word'),
            })}
            word={t('Site.Comparisons.Demo.Confirm.Word')}
            confirmLabel={t('Site.Comparisons.Demo.Modal.Delete.Action')}
            onConfirm={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </>
      }
      other={
        <>
          <button
            type="button"
            className="sh-btn"
            data-v="destructive"
            onClick={() => setShOpen(true)}
          >
            {deleteAccount}
          </button>
          <dialog
            ref={dlg}
            className="sh-dialog"
            aria-labelledby="sh-alertdlg-title"
            onClose={() => setShOpen(false)}
          >
            <h3 id="sh-alertdlg-title">{t('Site.Comparisons.Demo.Confirm.Sure.Heading')}</h3>
            <p>{t('Site.Comparisons.Demo.Account.Delete.Body')}</p>
            <div className="sh-dialog-foot">
              <button
                type="button"
                className="sh-btn"
                data-v="outline"
                onClick={() => setShOpen(false)}
              >
                {t('Site.Comparisons.Demo.Modal.Cancel.Action')}
              </button>
              <button type="button" className="sh-btn" onClick={() => setShOpen(false)}>
                {t('Site.Comparisons.Demo.Continue.Action')}
              </button>
            </div>
          </dialog>
        </>
      }
    />
  );
}

function SheetDemo() {
  const t = useComparisonT();
  const [open, setOpen] = useState(false);
  const [shOpen, setShOpen] = useState(false);
  const dlg = useDialog(shOpen);
  const edit = t('Site.Comparisons.Demo.Profile.Edit.Action');
  const intro = t('Site.Comparisons.Demo.Profile.Edit.Intro');
  return (
    <Pair
      title={t('Site.Comparisons.Demo.Sheet.Title')}
      name={NAME}
      themeClass={THEME}
      blueDesign={
        <>
          <Button icon={<PanelRight className="size-4" />} onClick={() => setOpen(true)}>
            {edit}
          </Button>
          <Sheet open={open} onClose={() => setOpen(false)} title={edit}>
            <p className="m-0 text-sm">{intro}</p>
          </Sheet>
        </>
      }
      other={
        <>
          <button type="button" className="sh-btn" data-v="outline" onClick={() => setShOpen(true)}>
            {edit}
          </button>
          <dialog
            ref={dlg}
            className="sh-sheet"
            aria-labelledby="sh-sheet-title"
            onClose={() => setShOpen(false)}
          >
            <h3 id="sh-sheet-title" className="m-0 text-lg font-semibold">
              {edit}
            </h3>
            <p className="sh-mute">{intro}</p>
            <div className="sh-dialog-foot">
              <button type="button" className="sh-btn" onClick={() => setShOpen(false)}>
                {t('Site.Comparisons.Demo.Profile.Save.Action')}
              </button>
            </div>
          </dialog>
        </>
      }
    />
  );
}

export function ShadcnOverlays() {
  const t = useComparisonT();
  return (
    <>
      <h2 className="mt-10 mb-3 text-xl font-semibold">
        {t('Site.Comparisons.More.Overlays.Heading')}
      </h2>
      <SwitchDemo />
      <TabsDemo />
      <ToastDemo />
      <AlertDemo />
      <ConfirmDemo />
      <SheetDemo />
      <ShadcnOverlays2 />
    </>
  );
}
