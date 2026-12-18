/**
 * UiBasicsDemo.tsx: small live demos for @blue-design/ui pieces the Showcase did not cover yet.
 *
 * Where it lives: apps/demo, each export is one Section of the Showcase. Covers Slider, Switch,
 * ListeningOrb, VvdIcon and the copy-to-clipboard hook. (SidePanel is shown by the real app
 * navigation of the site and this demo's own header, not in a box.)
 */
import {
  Badge,
  Button,
  ColorPicker,
  Input,
  LineTabs,
  ListeningOrb,
  Slider,
  Switch,
  useCopy,
  VolumeIcon,
  VVD_ICON_NAMES,
  VvdIcon,
} from '@blue-design/ui';
import { Check, ClipboardCopy, Mic, MicOff } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useDemosT } from './catalog.demos';

export function SliderSwitchDemo() {
  const t = useDemosT();
  const [volume, setVolume] = useState(40);
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState('one');
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Slider
        label={t('Demo.Ui.Slider.Volume.Label')}
        icon={<VolumeIcon value={volume} muted={!on} />}
        value={volume}
        onChange={setVolume}
        format={(v) => `${v}%`}
        disabled={!on}
      />
      <div className="flex items-center gap-3">
        <Switch label={t('Demo.Ui.Switch.Sound.Label')} checked={on} onChange={setOn} />
        <Switch
          label={t('Demo.Ui.Switch.Disabled.Label')}
          checked={false}
          onChange={() => {}}
          disabled
        />
        <Badge tone="accent">{t('Demo.Ui.Badge.New.Label')}</Badge>
        <Badge tone="ok" variant="solid">
          {t('Demo.Ui.Badge.Live.Label')}
        </Badge>
        <Badge tone="warn" variant="outline">
          {t('Demo.Ui.Badge.Beta.Label')}
        </Badge>
        <Badge tone="bad">3</Badge>
      </div>
      <LineTabs
        label={t('Demo.Ui.Tabs.Label')}
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'one', label: t('Demo.Ui.Tabs.One.Label') },
          { id: 'two', label: t('Demo.Ui.Tabs.Two.Label') },
          { id: 'three', label: t('Demo.Ui.Tabs.Three.Label'), disabled: true },
        ]}
      />
    </div>
  );
}

export function ListeningOrbDemo() {
  const t = useDemosT();
  const [active, setActive] = useState(true);
  // A fake voice: a slow wave with a faster ripple, read every frame by the orb.
  const getLevel = useCallback(() => {
    const t = performance.now() / 1000;
    return Math.max(0, Math.min(1, 0.45 + 0.35 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 7.3)));
  }, []);
  return (
    <div className="flex items-center gap-4">
      <ListeningOrb
        active={active}
        getLevel={getLevel}
        size={72}
        label={t('Demo.Ui.Orb.Listening.Label')}
      />
      <Button
        icon={active ? <MicOff size={16} /> : <Mic size={16} />}
        onClick={() => setActive(!active)}
      >
        {active ? t('Demo.Ui.Orb.Stop.Action') : t('Demo.Ui.Orb.Listen.Action')}
      </Button>
    </div>
  );
}

export function VvdIconDemo() {
  const t = useDemosT();
  const [variant, setVariant] = useState<'outline' | 'filled'>('outline');
  return (
    <div className="flex w-full flex-col gap-3">
      <Button
        icon={<VvdIcon name={VVD_ICON_NAMES[0] ?? 'close'} variant={variant} />}
        onClick={() => setVariant(variant === 'outline' ? 'filled' : 'outline')}
        className="self-start"
      >
        {variant === 'outline' ? t('Demo.Ui.Icon.Outline.Action') : t('Demo.Ui.Icon.Filled.Action')}
      </Button>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 p-0">
        {VVD_ICON_NAMES.slice(0, 48).map((name) => (
          <li
            key={name}
            className="flex flex-col items-center gap-1 rounded-lg border border-line p-2 text-xs text-mute"
          >
            <VvdIcon name={name} variant={variant} size={22} />
            <span className="max-w-full truncate">{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CopyDemo() {
  const t = useDemosT();
  const [text, setText] = useState('https://alderoberge.com/design');
  const { copy, state } = useCopy();
  return (
    <div className="flex w-full max-w-md items-end gap-2">
      <Input
        label={t('Demo.Ui.Copy.Text.Label')}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1"
      />
      <Button
        icon={state === 'copied' ? <Check size={16} /> : <ClipboardCopy size={16} />}
        variant={state === 'failed' ? 'danger' : 'secondary'}
        onClick={() => copy(text)}
      >
        {state === 'copied'
          ? t('Demo.Ui.Copy.Copied.Action')
          : state === 'failed'
            ? t('Demo.Ui.Copy.Failed.Action')
            : t('Demo.Ui.Copy.Copy.Action')}
      </Button>
    </div>
  );
}

export function ColorPickerDemo() {
  const t = useDemosT();
  const [colour, setColour] = useState('#7cf2c4');
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ColorPicker
        id="demo-text-colour"
        label={t('Demo.Ui.ColorPicker.Label')}
        value={colour}
        onChange={setColour}
      />
    </div>
  );
}
