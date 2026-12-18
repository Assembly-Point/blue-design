import { announce, type Level, toasts } from '@blue-design/feedback';
import { TimescaleControl } from '@blue-design/tokens';
import {
  BackdropControls,
  Button,
  Dialog,
  Dropdown,
  Input,
  SpinnerGallery,
  SplitPane,
} from '@blue-design/ui';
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
import { useShowcaseT } from './catalog.showcase';
import { FuzzyDemo, ScrollbarDemo, ShareCardDemo, UndoDemo } from './FeatureDemos';
import { FilesDemo } from './FilesDemo';
import { DataDialogsDemo, DebugLogDemo, KbdHighlightDemo, LegendDemo } from './PackageDemos';
import { PromptDemo } from './PromptDemo';
import {
  ColorPickerDemo,
  CopyDemo,
  ListeningOrbDemo,
  SliderSwitchDemo,
  VvdIconDemo,
} from './UiBasicsDemo';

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
      className={`rounded-blue-design border border-line bg-panel p-5 ${wide ? 'min-[1500px]:col-span-full' : ''}`}
    >
      <h2 className="mt-0 mb-3 text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}

export function Showcase() {
  const t = useShowcaseT();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');

  const fakeSave = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1200));
    setBusy(false);
    announce({
      level: 'success',
      title: t('Demo.Showcase.Button.Saved.Title'),
      body: t('Demo.Showcase.Button.Saved.Body'),
      source: 'Showcase',
    });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 min-[1500px]:grid-cols-2">
      <h1 className="m-0 text-3xl font-bold tracking-tight min-[1500px]:col-span-full">
        {t('Demo.Showcase.Title')}
      </h1>

      <Section title={t('Demo.Showcase.Spinners.Title')} wide>
        <TimescaleControl />
        <SpinnerGallery />
      </Section>

      <Section title={t('Demo.Showcase.Button.Title')}>
        <Button variant="primary" icon={<Plus className="size-4" />}>
          {t('Demo.Showcase.Button.Primary.Action')}
        </Button>
        <Button icon={<Download className="size-4" />}>
          {t('Demo.Showcase.Button.Secondary.Action')}
        </Button>
        <Button variant="ghost" icon={<Copy className="size-4" />}>
          {t('Demo.Showcase.Button.Ghost.Action')}
        </Button>
        <Button variant="danger" icon={<Trash2 className="size-4" />}>
          {t('Demo.Showcase.Button.Danger.Action')}
        </Button>
        <Button icon={<Check className="size-4" />} disabled>
          {t('Demo.Showcase.Button.Disabled.Action')}
        </Button>
        <Button
          variant="primary"
          icon={<Check className="size-4" />}
          loading={busy}
          onClick={fakeSave}
        >
          {t('Demo.Showcase.Button.AsyncSave.Action')}
        </Button>
        <Button
          icon={<Mail className="size-4" />}
          aria-label={t('Demo.Showcase.Button.Mail.Label')}
        />
      </Section>

      <Section title={t('Demo.Showcase.Dialog.Title')}>
        <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
          {t('Demo.Showcase.Dialog.Open.Action')}
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title={t('Demo.Showcase.Dialog.Popup.Title')}
          footer={
            <Button
              variant="primary"
              icon={<Check className="size-4" />}
              onClick={() => setOpen(false)}
            >
              {t('Demo.Showcase.Dialog.Confirm.Action')}
            </Button>
          }
        >
          <p className="mb-4 mt-0 text-mute">{t('Demo.Showcase.Dialog.Popup.Description')}</p>
          <BackdropControls />
        </Dialog>
      </Section>

      <Section title={t('Demo.Showcase.Prompt.Title')}>
        <PromptDemo />
      </Section>

      <Section title={t('Demo.Showcase.Files.Title')}>
        <FilesDemo />
      </Section>

      <Section title={t('Demo.Showcase.SliderSwitch.Title')}>
        <SliderSwitchDemo />
      </Section>

      <Section title={t('Demo.Showcase.ColorPicker.Title')}>
        <ColorPickerDemo />
      </Section>

      <Section title={t('Demo.Showcase.ListeningOrb.Title')}>
        <ListeningOrbDemo />
      </Section>

      <Section title={t('Demo.Showcase.VvdIcons.Title')} wide>
        <VvdIconDemo />
      </Section>

      <Section title={t('Demo.Showcase.Copy.Title')}>
        <CopyDemo />
      </Section>

      <Section title={t('Demo.Showcase.Shortcuts.Title')}>
        <KbdHighlightDemo />
      </Section>

      <Section title={t('Demo.Showcase.Legend.Title')}>
        <LegendDemo />
      </Section>

      <Section title={t('Demo.Showcase.DebugLog.Title')} wide>
        <DebugLogDemo />
      </Section>

      <Section title={t('Demo.Showcase.DataDialogs.Title')}>
        <DataDialogsDemo />
      </Section>

      <Section title={t('Demo.Showcase.Notifications.Title')}>
        {(['info', 'success', 'warning', 'error'] as Level[]).map((level) => (
          <Button
            key={level}
            icon={<Bell className="size-4" />}
            onClick={() =>
              announce({
                level,
                title: t('Demo.Showcase.Notifications.Level.Title', { level }),
                body: t('Demo.Showcase.Notifications.Level.Body'),
                source: 'Showcase',
                persistent: level === 'error',
              })
            }
          >
            {t('Demo.Showcase.Notifications.Level.Action', { level })}
          </Button>
        ))}
        <Button
          icon={<ExternalLink className="size-4" />}
          onClick={() =>
            announce({
              title: t('Demo.Showcase.Notifications.Report.Title'),
              source: 'Reports',
              onOpen: () =>
                toasts.show({ title: t('Demo.Showcase.Notifications.ReportOpened.Title') }),
            })
          }
        >
          {t('Demo.Showcase.Notifications.WithOpen.Action')}
        </Button>
        <Button
          icon={<Layers className="size-4" />}
          onClick={() => {
            for (let i = 1; i <= 5; i++)
              announce({
                level: (['info', 'success', 'warning'] as Level[])[i % 3],
                title: t('Demo.Showcase.Notifications.Burst.Title', { n: i }),
                source: 'Showcase',
              });
          }}
        >
          {t('Demo.Showcase.Notifications.Burst.Action')}
        </Button>
        <Button
          icon={<Bell className="size-4" />}
          onClick={() =>
            announce({
              level: 'error',
              title: t('Demo.Showcase.Notifications.SyncFailed.Title'),
              body: t('Demo.Showcase.Notifications.SyncFailed.Body'),
              persistent: true,
              source: 'Sync',
            })
          }
        >
          {t('Demo.Showcase.Notifications.Persistent.Action')}
        </Button>
      </Section>

      <Section title={t('Demo.Showcase.Dropdown.Title')}>
        <Dropdown
          label={t('Demo.Showcase.Dropdown.Actions.Label')}
          icon={<Plus className="size-4" />}
          items={[
            {
              id: 'copy',
              label: t('Demo.Showcase.Dropdown.Copy.Action'),
              icon: <Copy className="size-4" />,
              onSelect: () => announce({ title: t('Demo.Showcase.Dropdown.Copied.Title') }),
            },
            {
              id: 'dl',
              label: t('Demo.Showcase.Dropdown.Download.Action'),
              icon: <Download className="size-4" />,
              onSelect: () => announce({ title: t('Demo.Showcase.Dropdown.Downloading.Title') }),
            },
            {
              id: 'rm',
              label: t('Demo.Showcase.Dropdown.Delete.Action'),
              icon: <Trash2 className="size-4" />,
              danger: true,
              onSelect: () =>
                announce({ level: 'warning', title: t('Demo.Showcase.Dropdown.Deleted.Title') }),
            },
          ]}
        />
      </Section>

      <Section title={t('Demo.Showcase.Input.Title')}>
        <Input
          className="w-64"
          label={t('Demo.Showcase.Input.Name.Label')}
          icon={<Search className="size-4" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('Demo.Showcase.Input.Name.Placeholder')}
        />
        <Input
          className="w-64"
          label={t('Demo.Showcase.Input.WithError.Label')}
          error={t('Demo.Showcase.Input.Required.Error')}
        />
      </Section>

      <Section title={t('Demo.Showcase.CommandPalette.Title')}>
        <p className="m-0 text-sm text-mute">
          {t('Demo.Showcase.CommandPalette.Hint.Description', { ctrl: 'Ctrl', key: 'K' })}
        </p>
      </Section>

      <Section title={t('Demo.Showcase.Scene3D.Title')} wide>
        <div className="h-[clamp(12rem,36vh,40rem)] w-full">
          <Suspense fallback={<p className="text-mute">{t('Demo.Showcase.Scene3D.Loading')}</p>}>
            <Spinner3D />
          </Suspense>
        </div>
      </Section>

      <Section title={t('Demo.Showcase.Resizable.Title')} wide>
        <p className="m-0 mb-3 text-sm text-mute">{t('Demo.Showcase.Resizable.Description')}</p>
        <div className="h-48">
          <SplitPane
            id="demo-showcase-split"
            defaultSize={35}
            min={15}
            max={85}
            start={
              <div className="h-full rounded-lg bg-surface p-3">
                {t('Demo.Showcase.Resizable.Start.Label')}
              </div>
            }
            end={
              <div className="h-full rounded-lg bg-surface p-3">
                {t('Demo.Showcase.Resizable.End.Label')}
              </div>
            }
          />
        </div>
      </Section>

      <Section title={t('Demo.Showcase.Adaptive.Title')} wide>
        <AdaptiveSection />
      </Section>

      <Section title={t('Demo.Showcase.LinkPreview.Title')} wide>
        <ShareCardDemo />
      </Section>

      <Section title={t('Demo.Showcase.Scrollbars.Title')} wide>
        <ScrollbarDemo />
      </Section>

      <Section title={t('Demo.Showcase.Fuzzy.Title')}>
        <FuzzyDemo />
      </Section>

      <Section title={t('Demo.Showcase.Undo.Title')}>
        <UndoDemo />
      </Section>
    </div>
  );
}
