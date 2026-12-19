/**
 * UiBasicsDemo.tsx: small live demos of @blue-design/ui pieces, each doing a chore on the farm.
 *
 * Where it lives: apps/site/src/demo, each export is one Section of the Showcase. Covers Slider, Switch,
 * Badge, LineTabs (irrigation flow, pumps, ripeness, seasons), ListeningOrb (a voice note in the field),
 * VvdIcon and the copy-to-clipboard hook (a batch number). Every piece sits in a <Ds> frame so the design
 * lens can name it.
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
  tabId,
  tabPanelId,
  useCopy,
  VVD_ICON_NAMES,
  VvdIcon,
} from '@blue-design/ui';
import { Check, ClipboardCopy, Droplets, Mic, MicOff } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { useShowcaseT } from './catalog.showcase';

export function SliderSwitchDemo() {
  const t = useShowcaseT();
  const [flow, setFlow] = useState(40);
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState('flowering');
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Ds name="Slider">
        <Slider
          label={t('Demo.Showcase.Slider.Flow.Label')}
          icon={<Droplets className="size-4" />}
          value={flow}
          onChange={setFlow}
          format={(v) => `${v} %`}
          disabled={!on}
        />
      </Ds>
      <Ds name="Switch">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-sm">
            <Switch label={t('Demo.Showcase.Switch.Pump.Label')} checked={on} onChange={setOn} />
            <span>{t('Demo.Showcase.Switch.Pump.Label')}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-mute">
            <Switch
              label={t('Demo.Showcase.Switch.Heater.Label')}
              checked={false}
              onChange={() => {}}
              disabled
            />
            <span>{t('Demo.Showcase.Switch.Heater.Label')}</span>
          </div>
        </div>
      </Ds>
      <Ds name="Badge">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="accent">{t('Demo.Showcase.Badge.Flowering.Label')}</Badge>
          <Badge tone="ok" variant="solid">
            {t('Demo.Showcase.Badge.Ready.Label')}
          </Badge>
          <Badge tone="warn" variant="outline">
            {t('Demo.Showcase.Badge.Frost.Label')}
          </Badge>
          <Badge tone="bad">3</Badge>
        </div>
      </Ds>
      <Ds name="LineTabs">
        <LineTabs
          label={t('Demo.Showcase.Tabs.Label')}
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'flowering', label: t('Demo.Showcase.Tabs.Flowering.Label') },
            { id: 'harvest', label: t('Demo.Showcase.Tabs.Harvest.Label') },
            { id: 'next', label: t('Demo.Showcase.Tabs.Next.Label'), disabled: true },
          ]}
        />
        {/* Each tab points at its panel, so the panel must exist for the open tab. */}
        <div
          role="tabpanel"
          id={tabPanelId(tab)}
          aria-labelledby={tabId(tab)}
          className="pt-3 text-sm"
        >
          {tab === 'harvest'
            ? t('Demo.Showcase.Tabs.Harvest.Label')
            : t('Demo.Showcase.Tabs.Flowering.Label')}
        </div>
      </Ds>
    </div>
  );
}

export function ListeningOrbDemo() {
  const t = useShowcaseT();
  const [active, setActive] = useState(true);
  // A fake voice: a slow wave with a faster ripple, read every frame by the orb.
  const getLevel = useCallback(() => {
    const s = performance.now() / 1000;
    return Math.max(0, Math.min(1, 0.45 + 0.35 * Math.sin(s * 2.1) + 0.2 * Math.sin(s * 7.3)));
  }, []);
  return (
    <div className="flex items-center gap-4">
      <Ds name="ListeningOrb">
        <ListeningOrb
          active={active}
          getLevel={getLevel}
          size={72}
          label={t('Demo.Showcase.Orb.Listening.Label')}
        />
      </Ds>
      <Button
        icon={active ? <MicOff size={16} /> : <Mic size={16} />}
        onClick={() => setActive(!active)}
      >
        {active ? t('Demo.Showcase.Orb.Stop.Action') : t('Demo.Showcase.Orb.Listen.Action')}
      </Button>
    </div>
  );
}

export function VvdIconDemo() {
  const t = useShowcaseT();
  const [variant, setVariant] = useState<'outline' | 'filled'>('outline');
  return (
    <div className="flex w-full flex-col gap-3">
      <Button
        icon={<VvdIcon name={VVD_ICON_NAMES[0] ?? 'close'} variant={variant} />}
        onClick={() => setVariant(variant === 'outline' ? 'filled' : 'outline')}
        className="self-start"
      >
        {variant === 'outline'
          ? t('Demo.Showcase.Icon.Outline.Action')
          : t('Demo.Showcase.Icon.Filled.Action')}
      </Button>
      <Ds name="VvdIcon">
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
      </Ds>
    </div>
  );
}

export function CopyDemo() {
  const t = useShowcaseT();
  const [text, setText] = useState('LOT-2026-012');
  const { copy, state } = useCopy();
  return (
    <div className="flex w-full max-w-md items-end gap-2">
      <Ds name="Input" className="flex-1">
        <Input
          label={t('Demo.Showcase.Copy.Text.Label')}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Ds>
      <Button
        icon={state === 'copied' ? <Check size={16} /> : <ClipboardCopy size={16} />}
        variant={state === 'failed' ? 'danger' : 'secondary'}
        onClick={() => copy(text)}
      >
        {state === 'copied'
          ? t('Demo.Showcase.Copy.Copied.Action')
          : state === 'failed'
            ? t('Demo.Showcase.Copy.Failed.Action')
            : t('Demo.Showcase.Copy.Copy.Action')}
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
