/**
 * Showcase.tsx: the demo front page, the design system's components at work on the blueberry farm.
 *
 * Where it lives: apps/site/src/demo, the /design/demo page. Each Section shows one component (or a few that
 * belong together) doing a real chore of Ferme Bleuet: watering, harvesting field 3, approving batch 12.
 * Problem: a component gallery proves the parts exist; it does not prove they work together. Here they
 * are used the way the Bleuet app uses them, and each sits in a <Ds> frame so the design lens can name it.
 * Gotcha: the notifications and the harvest dialog really fire (bell, toasts, blueberry confetti).
 */
import { announce } from '@blue-design/feedback';
import { TimescaleControl } from '@blue-design/tokens';
import { Button, Dropdown, Input, SplitPane } from '@blue-design/ui';
import { Check, Copy, Download, Droplets, Mail, Plus, Search, Trash2 } from 'lucide-react';
import { lazy, type ReactNode, Suspense, useState } from 'react';
import { Ds } from '../farm/xray';
import { AdaptiveSection } from './AdaptiveSection';
import { useShowcaseT } from './catalog.showcase';
import { FarmNotifications } from './FarmNotifications';
import { FarmSpinners } from './FarmSpinners';
import { FuzzyDemo, ScrollbarDemo, ShareCardDemo, UndoDemo } from './FeatureDemos';
import { FilesDemo } from './FilesDemo';
import { HarvestDialog } from './HarvestDialog';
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
  const [busy, setBusy] = useState(false);
  const [batch, setBatch] = useState('');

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
      <header className="min-[1500px]:col-span-full">
        <h1 className="m-0 mb-1.5 text-3xl font-bold tracking-tight">{t('Demo.Showcase.Title')}</h1>
        <p className="m-0 max-w-[48rem] text-mute">{t('Demo.Showcase.Lead')}</p>
      </header>

      <Section title={t('Demo.Showcase.Spinners.Title')} wide>
        <div className="w-full">
          <Ds name="TimescaleControl">
            <TimescaleControl />
          </Ds>
        </div>
        <FarmSpinners />
      </Section>

      <Section title={t('Demo.Showcase.Button.Title')}>
        <Ds name="Button" className="flex flex-wrap items-start gap-3">
          <Button variant="primary" icon={<Droplets className="size-4" />}>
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
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.Dialog.Title')}>
        <HarvestDialog />
      </Section>

      <Section title={t('Demo.Showcase.Prompt.Title')}>
        <PromptDemo />
      </Section>

      <Section title={t('Demo.Showcase.Files.Title')}>
        <Ds name="FileDropZone" className="w-full">
          <FilesDemo />
        </Ds>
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
        <FarmNotifications />
      </Section>

      <Section title={t('Demo.Showcase.Dropdown.Title')}>
        <Ds name="Dropdown">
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
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.Input.Title')}>
        <Ds name="Input">
          <Input
            className="w-64"
            label={t('Demo.Showcase.Input.Name.Label')}
            icon={<Search className="size-4" />}
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            placeholder={t('Demo.Showcase.Input.Name.Placeholder')}
          />
        </Ds>
        <Ds name="Input">
          <Input
            className="w-64"
            label={t('Demo.Showcase.Input.WithError.Label')}
            error={t('Demo.Showcase.Input.Required.Error')}
          />
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.CommandPalette.Title')}>
        <Ds name="CommandPalette">
          <p className="m-0 text-sm text-mute">
            {t('Demo.Showcase.CommandPalette.Hint.Description', { ctrl: 'Ctrl', key: 'K' })}
          </p>
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.Scene3D.Title')} wide>
        <Ds name="Scene3D" className="h-[clamp(12rem,36vh,40rem)] w-full">
          <Suspense fallback={<p className="text-mute">{t('Demo.Showcase.Scene3D.Loading')}</p>}>
            <Spinner3D />
          </Suspense>
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.Resizable.Title')} wide>
        <p className="m-0 mb-3 w-full text-sm text-mute">
          {t('Demo.Showcase.Resizable.Description')}
        </p>
        <Ds name="SplitPane" className="h-48 w-full">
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
        </Ds>
      </Section>

      <Section title={t('Demo.Showcase.Adaptive.Title')} wide>
        <Ds name="AdaptivePerformancePanel" className="w-full">
          <AdaptiveSection />
        </Ds>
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
