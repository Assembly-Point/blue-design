import { announce, ConfirmSheet, ErrorBlock, Sheet } from '@apds/feedback';
import { Tabs } from '@apds/shell';
import { Button, Switch } from '@apds/ui';
import { AlertCircle, BarChart3, Bell, FileText, PanelRight, Trash2, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  const [a, setA] = useState(true);
  const [b, setB] = useState(true);
  return (
    <Pair
      title="Switch"
      name={NAME}
      themeClass={THEME}
      apds={
        <div className="flex items-center gap-3">
          <Switch label="Airplane mode" checked={a} onChange={setA} />
          <span>Airplane mode</span>
        </div>
      }
      other={
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={b}
            aria-label="Airplane mode"
            className="sh-switch"
            onClick={() => setB(!b)}
          />
          <span>Airplane mode</span>
        </div>
      }
    />
  );
}

const TAB_NAMES = { one: 'Account', two: 'Password', three: 'Team' } as const;
type TabId = keyof typeof TAB_NAMES;

function TabsDemo() {
  const [a, setA] = useState('one');
  const [b, setB] = useState<TabId>('one');
  return (
    <Pair
      title="Tabs"
      name={NAME}
      themeClass={THEME}
      apds={
        <Tabs
          label="Settings"
          active={a}
          onSelect={setA}
          tabs={[
            { id: 'one', label: 'Account', icon: <FileText size={16} /> },
            { id: 'two', label: 'Password', icon: <BarChart3 size={16} /> },
            { id: 'three', label: 'Team', icon: <Users size={16} /> },
          ]}
        />
      }
      other={
        <div>
          <div className="sh-tabs-list" role="tablist" aria-label="Settings">
            {(Object.keys(TAB_NAMES) as TabId[]).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={b === id}
                className="sh-tab"
                onClick={() => setB(id)}
              >
                {TAB_NAMES[id]}
              </button>
            ))}
          </div>
          <div className="sh-tab-panel" role="tabpanel">
            {TAB_NAMES[b]} settings
          </div>
        </div>
      }
    />
  );
}

function ToastDemo() {
  const [shown, setShown] = useState(false);
  return (
    <Pair
      title="Toast"
      name={NAME}
      themeClass={THEME}
      apds={
        <Button
          icon={<Bell className="size-4" />}
          onClick={() =>
            announce({ level: 'success', title: 'Event created', body: 'Sunday at 9:00 AM' })
          }
        >
          Show toast
        </Button>
      }
      other={
        <div className="grid gap-3">
          <button type="button" className="sh-btn" data-v="outline" onClick={() => setShown(true)}>
            Show toast
          </button>
          {shown && (
            <div className="sh-toast" role="status">
              <div>
                <strong>Event created</strong>
                <span className="sh-mute">Sunday at 9:00 AM</span>
              </div>
              <button
                type="button"
                className="sh-btn"
                data-v="outline"
                onClick={() => setShown(false)}
              >
                Undo
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}

function AlertDemo() {
  return (
    <Pair
      title="Alert / error block"
      name={NAME}
      themeClass={THEME}
      apds={
        <ErrorBlock
          title="Could not save"
          error={new Error('Your session has expired.')}
          onRetry={() => undefined}
        />
      }
      other={
        <div className="sh-alert" role="alert">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          <div>
            <strong>Could not save</strong>
            <p>Your session has expired.</p>
          </div>
        </div>
      }
    />
  );
}

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [shOpen, setShOpen] = useState(false);
  const dlg = useDialog(shOpen);
  return (
    <Pair
      title="Confirm dialog"
      name={NAME}
      themeClass={THEME}
      apds={
        <>
          <Button
            variant="danger"
            icon={<Trash2 className="size-4" />}
            onClick={() => setOpen(true)}
          >
            Delete account
          </Button>
          <ConfirmSheet
            open={open}
            title="Delete account?"
            message="This cannot be undone. Type the word to confirm."
            word="delete"
            confirmLabel="Delete"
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
            Delete account
          </button>
          <dialog
            ref={dlg}
            className="sh-dialog"
            aria-labelledby="sh-alertdlg-title"
            onClose={() => setShOpen(false)}
          >
            <h3 id="sh-alertdlg-title">Are you absolutely sure?</h3>
            <p>This action cannot be undone. It will permanently delete your account.</p>
            <div className="sh-dialog-foot">
              <button
                type="button"
                className="sh-btn"
                data-v="outline"
                onClick={() => setShOpen(false)}
              >
                Cancel
              </button>
              <button type="button" className="sh-btn" onClick={() => setShOpen(false)}>
                Continue
              </button>
            </div>
          </dialog>
        </>
      }
    />
  );
}

function SheetDemo() {
  const [open, setOpen] = useState(false);
  const [shOpen, setShOpen] = useState(false);
  const dlg = useDialog(shOpen);
  return (
    <Pair
      title="Sheet"
      name={NAME}
      themeClass={THEME}
      apds={
        <>
          <Button icon={<PanelRight className="size-4" />} onClick={() => setOpen(true)}>
            Edit profile
          </Button>
          <Sheet open={open} onClose={() => setOpen(false)} title="Edit profile">
            <p className="m-0 text-sm">Make changes to your profile here.</p>
          </Sheet>
        </>
      }
      other={
        <>
          <button type="button" className="sh-btn" data-v="outline" onClick={() => setShOpen(true)}>
            Edit profile
          </button>
          <dialog
            ref={dlg}
            className="sh-sheet"
            aria-labelledby="sh-sheet-title"
            onClose={() => setShOpen(false)}
          >
            <h3 id="sh-sheet-title" className="m-0 text-lg font-semibold">
              Edit profile
            </h3>
            <p className="sh-mute">Make changes to your profile here.</p>
            <div className="sh-dialog-foot">
              <button type="button" className="sh-btn" onClick={() => setShOpen(false)}>
                Save changes
              </button>
            </div>
          </dialog>
        </>
      }
    />
  );
}

export function ShadcnOverlays() {
  return (
    <>
      <h2 className="mt-10 mb-3 text-xl font-semibold">
        More shadcn/ui comparisons: overlays and navigation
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
