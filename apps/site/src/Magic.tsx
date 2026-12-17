import {
  Button,
  Dialog,
  Dropdown,
  Glass,
  Input,
  ListeningOrb,
  sparkleBurst,
  useMicLevel,
} from '@apds/ui';
import { Check, Copy, Mic, MicOff, Save, Share2, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-10 mb-1 text-xl font-semibold">{children}</h2>
);
const Note = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-4 text-sm text-mute">{children}</p>
);
const Stage = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-apds border border-line bg-panel p-5 ${className}`}>{children}</div>
);

const NEXT: { name: string; text: string; built: boolean }[] = [
  {
    name: 'Ripple',
    text: 'Every button ripples from the press and bounces off its edges.',
    built: true,
  },
  {
    name: 'Magic outline',
    text: 'A pearl, sparkling border for anything that listens.',
    built: true,
  },
  { name: 'Pearl', text: 'An iridescent surface with a gloss sweep.', built: true },
  {
    name: 'Liquid glass',
    text: 'Blurred panels with a bright rim and a light that follows you.',
    built: true,
  },
  { name: 'Shimmer', text: 'A glint that passes over text that is working or new.', built: true },
  { name: 'Sparkle burst', text: 'A small burst of stars when something succeeds.', built: true },
  {
    name: 'Glass dialogs and menus',
    text: 'Popups become liquid glass over a softly blurred page.',
    built: true,
  },
  {
    name: 'Pearl focus ring',
    text: 'Keyboard focus draws a soft pearl halo on every control.',
    built: true,
  },
  { name: 'Listening orb', text: 'A pearl orb that breathes with your voice.', built: true },
];

export function Magic() {
  const [listening, setListening] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [orbOn, setOrbOn] = useState(false);
  const mic = useMicLevel(orbOn);
  const voiceMic = useMicLevel(listening);

  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">Magic</h1>
      <p className="m-0 mb-2 text-[1.0625rem] text-mute">
        Where our UIs are going: clean, minimal, pearlescent, with a little glimmer. Everything here
        is live.
      </p>

      <H2>Ripple</H2>
      <Note>
        Every button answers a press with a ring from where you pressed. It bounces off the edges.
        Press them.
      </Note>
      <Stage className="flex flex-wrap items-center gap-3">
        <Button variant="primary" icon={<Check className="size-4" />}>
          Primary
        </Button>
        <Button icon={<Sparkles className="size-4" />}>Secondary</Button>
        <Button variant="ghost" icon={<Wand2 className="size-4" />}>
          Ghost
        </Button>
        <Button variant="pearl" icon={<Sparkles className="size-4" />}>
          Pearl
        </Button>
        <Button
          variant="primary"
          className="h-24 w-full sm:w-80"
          icon={<Sparkles className="size-4" />}
        >
          A big button shows the bounce
        </Button>
      </Stage>

      <H2>Magic outline</H2>
      <Note>For anything that listens. Turn on voice and the field comes alive.</Note>
      <Stage>
        <div className="flex flex-wrap items-end gap-3">
          <Input
            className="min-w-48 flex-1"
            label="Describe the photo"
            placeholder={listening ? 'Listening' : 'Type or use your voice'}
            magic={listening}
            getLevel={voiceMic.error ? undefined : voiceMic.getLevel}
            icon={<Sparkles className="size-4" />}
            trailing={
              listening && !voiceMic.error ? (
                <ListeningOrb active size={22} getLevel={voiceMic.getLevel} />
              ) : undefined
            }
          />
          <Button
            variant={listening ? 'pearl' : 'secondary'}
            aria-pressed={listening}
            aria-label={listening ? 'Stop voice' : 'Start voice'}
            icon={listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            onClick={() => setListening((v) => !v)}
          >
            {listening ? 'Stop' : 'Voice'}
          </Button>
        </div>
      </Stage>

      <H2>Liquid glass</H2>
      <Note>Move the pointer over the panel.</Note>
      <div className="relative overflow-hidden rounded-apds p-6 sm:p-10">
        <div aria-hidden className="absolute inset-0 bg-[#1b1340]" />
        <div
          aria-hidden
          className="absolute -top-10 -left-6 size-48 rounded-full bg-[#ff6fb5] blur-2xl"
        />
        <div
          aria-hidden
          className="absolute right-4 -bottom-12 size-56 rounded-full bg-[#4aa8ff] blur-2xl"
        />
        <div
          aria-hidden
          className="absolute top-8 left-1/2 size-32 rounded-full bg-[#ffd56a] blur-2xl"
        />
        <Glass className="relative mx-auto max-w-sm p-5 text-white">
          <h3 className="m-0 mb-1 text-base font-semibold">Photo metadata</h3>
          <p className="m-0 mb-4 text-sm text-white/75">12 photos described. 3 waiting for you.</p>
          <div className="flex gap-2">
            <Button variant="pearl" icon={<Check className="size-4" />}>
              Review
            </Button>
            <Button variant="ghost" className="text-white hover:bg-white/15">
              Later
            </Button>
          </div>
        </Glass>
      </div>

      <H2>Shimmer and pearl</H2>
      <Note>A glint over text that is new or working.</Note>
      <Stage className="flex flex-wrap items-center justify-between gap-4">
        <span className="apds-shimmer text-2xl font-bold tracking-tight">
          Writing your description
        </span>
        <span className="apds-pearl rounded-full px-3 py-1 text-sm font-medium">New</span>
      </Stage>

      <H2>Sparkle burst</H2>
      <Note>A small celebration when something works.</Note>
      <Stage>
        <Button
          variant="primary"
          icon={saved ? <Check className="size-4" /> : <Save className="size-4" />}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            sparkleBurst(r.left + r.width / 2, r.top + r.height / 2);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
        >
          {saved ? 'Saved' : 'Save'}
        </Button>
      </Stage>

      <H2>Glass popups and pearl focus</H2>
      <Note>Dialogs and menus are liquid glass. Press Tab: focus is a soft pearl halo.</Note>
      <Stage className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          icon={<Sparkles className="size-4" />}
          onClick={() => setDialog(true)}
        >
          Open a glass dialog
        </Button>
        <Dropdown
          label="Menu"
          icon={<Share2 className="size-4" />}
          items={[
            {
              id: 'copy',
              label: 'Copy link',
              icon: <Copy className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'share',
              label: 'Share',
              icon: <Share2 className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'del',
              label: 'Delete',
              icon: <Trash2 className="size-4" />,
              danger: true,
              onSelect: () => {},
            },
          ]}
        />
        <Input className="min-w-48 flex-1" label="Press Tab to here" placeholder="Focus me" />
      </Stage>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Photo metadata"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(false)}>
              Later
            </Button>
            <Button
              variant="pearl"
              icon={<Check className="size-4" />}
              onClick={() => setDialog(false)}
            >
              Review
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-mute">12 photos described. 3 waiting for you.</p>
      </Dialog>

      <H2>Listening orb</H2>
      <Note>It follows your microphone. Audio stays in the page and is never recorded.</Note>
      <Stage className="flex flex-wrap items-center gap-5">
        <ListeningOrb active={orbOn && !mic.error} getLevel={mic.getLevel} />
        <div className="flex flex-col items-start gap-2">
          <Button
            variant={orbOn ? 'pearl' : 'primary'}
            aria-pressed={orbOn}
            icon={orbOn ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            onClick={() => setOrbOn((v) => !v)}
          >
            {orbOn ? 'Stop listening' : 'Listen'}
          </Button>
          {mic.error && (
            <span className="text-sm text-bad">
              {mic.error === 'denied'
                ? 'Microphone blocked. Allow it in the browser to try.'
                : 'This browser has no microphone access.'}
            </span>
          )}
        </div>
      </Stage>

      <H2>What is coming</H2>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {NEXT.map((n) => (
          <div key={n.name} className="rounded-apds border border-line bg-panel p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-base font-semibold">{n.name}</h3>
              <span className={`text-xs ${n.built ? 'text-ok' : 'text-mute'}`}>
                {n.built ? 'Built' : 'Next'}
              </span>
            </div>
            <p className="m-0 mt-1 text-sm text-mute">{n.text}</p>
          </div>
        ))}
      </div>

      <H2>Rules</H2>
      <ul className="m-0 mt-2 list-disc pl-5 text-sm text-mute">
        <li>Magic answers an action or a state. It never decorates an idle screen.</li>
        <li>Color changes and light, never size or position of a control.</li>
        <li>Reduced motion turns the movement off and keeps the look.</li>
        <li>One magic thing at a time per view.</li>
      </ul>
    </>
  );
}
