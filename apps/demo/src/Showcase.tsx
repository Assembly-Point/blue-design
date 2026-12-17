import {
  BackdropControls,
  Button,
  Dialog,
  Dropdown,
  Input,
  notify,
  SpinnerGallery,
  type ToastKind,
  useNotifications,
} from '@apds/ui';
import { Bell, Check, Copy, Download, Mail, Plus, Search, Trash2 } from 'lucide-react';
import { lazy, type ReactNode, Suspense, useState } from 'react';

const Spinner3D = lazy(() => import('./Spinner3D'));

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-apds border border-line bg-panel p-5">
      <h2 className="mt-0 mb-3 text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}

export function Showcase() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const history = useNotifications((s) => s.history);

  const fakeSave = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1200));
    setBusy(false);
    notify({ kind: 'success', title: 'Saved', body: 'The async action finished.' });
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold tracking-tight">Components</h1>

      <Section title="Spinners">
        <SpinnerGallery />
      </Section>

      <Section title="Button">
        <Button variant="primary" icon={<Plus className="size-4" />}>
          Primary
        </Button>
        <Button icon={<Download className="size-4" />}>Secondary</Button>
        <Button variant="ghost" icon={<Copy className="size-4" />}>
          Ghost
        </Button>
        <Button variant="danger" icon={<Trash2 className="size-4" />}>
          Danger
        </Button>
        <Button icon={<Check className="size-4" />} disabled>
          Disabled
        </Button>
        <Button
          variant="primary"
          icon={<Check className="size-4" />}
          loading={busy}
          onClick={fakeSave}
        >
          Async save
        </Button>
        <Button icon={<Mail className="size-4" />} aria-label="Mail (icon only)" />
      </Section>

      <Section title="Dialog (popup)">
        <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
          Open a popup
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="A popup over the page"
          footer={
            <Button
              variant="primary"
              icon={<Check className="size-4" />}
              onClick={() => setOpen(false)}
            >
              Got it
            </Button>
          }
        >
          <p className="mb-4 mt-0 text-mute">
            Escape, the backdrop and the close button all dismiss it.
          </p>
          <BackdropControls />
        </Dialog>
      </Section>

      <Section title="Notifications">
        {(['info', 'success', 'warning', 'error'] as ToastKind[]).map((kind) => (
          <Button
            key={kind}
            icon={<Bell className="size-4" />}
            onClick={() =>
              notify({ kind, title: `A ${kind} notification`, body: 'Click x to dismiss.' })
            }
          >
            {kind}
          </Button>
        ))}
        <span className="self-center text-sm text-mute">{history.length} in history</span>
      </Section>

      <Section title="Dropdown">
        <Dropdown
          label="Actions"
          icon={<Plus className="size-4" />}
          items={[
            {
              id: 'copy',
              label: 'Copy',
              icon: <Copy className="size-4" />,
              onSelect: () => notify({ title: 'Copied' }),
            },
            {
              id: 'dl',
              label: 'Download',
              icon: <Download className="size-4" />,
              onSelect: () => notify({ title: 'Downloading' }),
            },
            {
              id: 'rm',
              label: 'Delete',
              icon: <Trash2 className="size-4" />,
              danger: true,
              onSelect: () => notify({ kind: 'warning', title: 'Deleted' }),
            },
          ]}
        />
      </Section>

      <Section title="Input">
        <Input
          className="w-64"
          label="Your name"
          icon={<Search className="size-4" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type here"
        />
        <Input className="w-64" label="With an error" error="This field is required" />
      </Section>

      <Section title="Command palette">
        <p className="m-0 text-sm text-mute">
          Press <kbd className="rounded border border-line px-1.5">Ctrl</kbd> +{' '}
          <kbd className="rounded border border-line px-1.5">K</kbd> and type any part of a command.
        </p>
      </Section>

      <Section title="3D (React Three Fiber)">
        <div className="h-48 w-full">
          <Suspense fallback={<p className="text-mute">Loading 3D</p>}>
            <Spinner3D />
          </Suspense>
        </div>
      </Section>
    </div>
  );
}
