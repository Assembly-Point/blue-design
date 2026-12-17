/**
 * UiBasicsDemo.tsx: small live demos for @apds/ui pieces the Showcase did not cover yet.
 *
 * Where it lives: apps/demo, each export is one Section of the Showcase. Covers Slider, Switch,
 * ListeningOrb, VvdIcon and the copy-to-clipboard hook. (SidePanel is shown by the real app
 * navigation of the site and this demo's own header, not in a box.)
 */
import {
  Badge,
  Button,
  Input,
  LineTabs,
  ListeningOrb,
  Slider,
  Switch,
  useCopy,
  VVD_ICON_NAMES,
  VvdIcon,
} from '@apds/ui';
import { Check, ClipboardCopy, Mic, MicOff } from 'lucide-react';
import { useCallback, useState } from 'react';

export function SliderSwitchDemo() {
  const [volume, setVolume] = useState(40);
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState('one');
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Slider
        label="Volume"
        value={volume}
        onChange={setVolume}
        format={(v) => `${v}%`}
        disabled={!on}
      />
      <div className="flex items-center gap-3">
        <Switch label="Sound on" checked={on} onChange={setOn} />
        <Switch label="Disabled" checked={false} onChange={() => {}} disabled />
        <Badge tone="accent">New</Badge>
        <Badge tone="ok" variant="solid">
          Live
        </Badge>
        <Badge tone="warn" variant="outline">
          Beta
        </Badge>
        <Badge tone="bad">3</Badge>
      </div>
      <LineTabs
        label="Sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'one', label: 'One' },
          { id: 'two', label: 'Two' },
          { id: 'three', label: 'Three', disabled: true },
        ]}
      />
    </div>
  );
}

export function ListeningOrbDemo() {
  const [active, setActive] = useState(true);
  // A fake voice: a slow wave with a faster ripple, read every frame by the orb.
  const getLevel = useCallback(() => {
    const t = performance.now() / 1000;
    return Math.max(0, Math.min(1, 0.45 + 0.35 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 7.3)));
  }, []);
  return (
    <div className="flex items-center gap-4">
      <ListeningOrb active={active} getLevel={getLevel} size={72} label="Listening" />
      <Button
        icon={active ? <MicOff size={16} /> : <Mic size={16} />}
        onClick={() => setActive(!active)}
      >
        {active ? 'Stop' : 'Listen'}
      </Button>
    </div>
  );
}

export function VvdIconDemo() {
  const [variant, setVariant] = useState<'outline' | 'filled'>('outline');
  return (
    <div className="flex w-full flex-col gap-3">
      <Button
        icon={<VvdIcon name={VVD_ICON_NAMES[0] ?? 'close'} variant={variant} />}
        onClick={() => setVariant(variant === 'outline' ? 'filled' : 'outline')}
        className="self-start"
      >
        {variant}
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
  const [text, setText] = useState('https://alderoberge.com/design');
  const { copy, state } = useCopy();
  return (
    <div className="flex w-full max-w-md items-end gap-2">
      <Input
        label="Text to copy"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1"
      />
      <Button
        icon={state === 'copied' ? <Check size={16} /> : <ClipboardCopy size={16} />}
        variant={state === 'failed' ? 'danger' : 'secondary'}
        onClick={() => copy(text)}
      >
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : 'Copy'}
      </Button>
    </div>
  );
}
