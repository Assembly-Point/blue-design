import { announce, type Level, toasts } from '@apds/feedback';
import { TimescaleControl } from '@apds/tokens';
import {
  BackdropControls,
  Button,
  Dialog,
  Dropdown,
  Input,
  SpinnerGallery,
  SplitPane,
} from '@apds/ui';
import {
  Bell,
  Check,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Mail,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { lazy, type ReactNode, Suspense, useState } from 'react';
import { AdaptiveSection } from './AdaptiveSection';
import { FuzzyDemo, ScrollbarDemo, ShareCardDemo, UndoDemo } from './FeatureDemos';
import { FilesDemo } from './FilesDemo';
import { DataDialogsDemo, DebugLogDemo, KbdHighlightDemo, LegendDemo } from './PackageDemos';
import { PromptDemo } from './PromptDemo';
import { CopyDemo, ListeningOrbDemo, SliderSwitchDemo, VvdIconDemo } from './UiBasicsDemo';

const Spinner3D = lazy(() => import('./Spinner3D'));

function Section({
  title,
  children,
  wide,
}: {
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section
      className={`rounded-apds border border-line bg-panel p-5 ${wide ? 'min-[1500px]:col-span-full' : ''}`}
    >
      <h2 className="mt-0 mb-3 text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}

export function Showcase() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');

  const fakeSave = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1200));
    setBusy(false);
    announce({
      level: 'success',
      title: 'Saved',
      body: 'The async action finished.',
      source: 'Showcase',
    });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 min-[1500px]:grid-cols-2">
      <h1 className="m-0 text-3xl font-bold tracking-tight min-[1500px]:col-span-full">
        Components
      </h1>

      <Section title="Spinners" wide>
        <TimescaleControl />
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

      <Section title="Prompt (ask a question)">
        <PromptDemo />
      </Section>

      <Section title="Files (drag and drop, import, link, convert)">
        <FilesDemo />
      </Section>

      <Section title="Slider and Switch">
        <SliderSwitchDemo />
      </Section>

      <Section title="Listening orb">
        <ListeningOrbDemo />
      </Section>

      <Section title="VVD icons" wide>
        <VvdIconDemo />
      </Section>

      <Section title="Copy to clipboard">
        <CopyDemo />
      </Section>

      <Section title="Shortcut keys and highlighted matches">
        <KbdHighlightDemo />
      </Section>

      <Section title="Chart legend and markers">
        <LegendDemo />
      </Section>

      <Section title="Debug log" wide>
        <DebugLogDemo />
      </Section>

      <Section title="Export and delete all data">
        <DataDialogsDemo />
      </Section>

      <Section title="Notifications">
        {(['info', 'success', 'warning', 'error'] as Level[]).map((level) => (
          <Button
            key={level}
            icon={<Bell className="size-4" />}
            onClick={() =>
              announce({
                level,
                title: `A ${level} notification`,
                body: 'It lands in the bell too.',
                source: 'Showcase',
                persistent: level === 'error',
              })
            }
          >
            {level}
          </Button>
        ))}
        <Button
          icon={<ExternalLink className="size-4" />}
          onClick={() =>
            announce({
              title: 'Report is ready',
              source: 'Reports',
              onOpen: () => toasts.show({ title: 'Opened the report' }),
            })
          }
        >
          With Open action
        </Button>
        <Button
          icon={<Layers className="size-4" />}
          onClick={() => {
            for (let i = 1; i <= 5; i++)
              announce({
                level: (['info', 'success', 'warning'] as Level[])[i % 3],
                title: `Burst ${i} of 5`,
                source: 'Showcase',
              });
          }}
        >
          Burst of 5
        </Button>
        <Button
          icon={<Bell className="size-4" />}
          onClick={() =>
            announce({
              level: 'error',
              title: 'Sync failed',
              body: 'Stays until you close it.',
              persistent: true,
              source: 'Sync',
            })
          }
        >
          Persistent error
        </Button>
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
              onSelect: () => announce({ title: 'Copied' }),
            },
            {
              id: 'dl',
              label: 'Download',
              icon: <Download className="size-4" />,
              onSelect: () => announce({ title: 'Downloading' }),
            },
            {
              id: 'rm',
              label: 'Delete',
              icon: <Trash2 className="size-4" />,
              danger: true,
              onSelect: () => announce({ level: 'warning', title: 'Deleted' }),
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

      <Section title="3D (React Three Fiber)" wide>
        <div className="h-[clamp(12rem,36vh,40rem)] w-full">
          <Suspense fallback={<p className="text-mute">Loading 3D</p>}>
            <Spinner3D />
          </Suspense>
        </div>
      </Section>

      <Section title="Resizable sections" wide>
        <p className="m-0 mb-3 text-sm text-mute">
          Drag the divider, use the arrow keys, or double-click it to reset.
        </p>
        <div className="h-48">
          <SplitPane
            id="demo-showcase-split"
            defaultSize={35}
            min={15}
            max={85}
            start={<div className="h-full rounded-lg bg-surface p-3">Start panel</div>}
            end={<div className="h-full rounded-lg bg-surface p-3">End panel</div>}
          />
        </div>
      </Section>

      <Section title="Adaptive performance" wide>
        <AdaptiveSection />
      </Section>

      <Section title="Link preview (share card)" wide>
        <ShareCardDemo />
      </Section>

      <Section title="Themed scrollbars" wide>
        <ScrollbarDemo />
      </Section>

      <Section title="Fuzzy search">
        <FuzzyDemo />
      </Section>

      <Section title="Undo a delete">
        <UndoDemo />
      </Section>
    </div>
  );
}
