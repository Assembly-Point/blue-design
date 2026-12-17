/**
 * Magic.tsx: the "magic" wiki page, a gallery of the visual effects APDS ships (glass, particles, orbs).
 *
 * Where it lives: apps/site/src, the wiki page that shows the effects in one place.
 * Problem: effects are easy to overuse and hard to judge from code. Designers need to see each one
 * next to its controls, to decide when it is worth the cost on a phone.
 * What it does: shows the glass surfaces, the particle presets (PARTICLE_PRESETS) and the listening
 * orb, with dialogs and dropdowns to tune them live.
 * Gotcha: these effects are heavy by design, so check them on a phone as well as on a laptop, and
 * look at how economy mode lightens them.
 */
import {
  Button,
  Dialog,
  Dropdown,
  Glass,
  Input,
  ListeningOrb,
  PARTICLE_DEFS,
  PARTICLE_PRESETS,
  type ParticlePreset,
  Particles,
  type ParticlesHandle,
  particles,
  useMicLevel,
} from '@apds/ui';
import {
  Check,
  Copy,
  Mic,
  MicOff,
  PartyPopper,
  Share2,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { type ReactNode, useRef, useState } from 'react';
import { useMagicT } from './catalog.magic';
import { useSiteT } from './i18n';

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-10 mb-1 text-xl font-semibold">{children}</h2>
);
const Note = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-4 text-sm text-mute">{children}</p>
);
const Stage = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-apds border border-line bg-panel p-5 ${className}`}>{children}</div>
);

const NEXT = [
  {
    title: 'Site.Magic.Next.Ripple.Title',
    text: 'Site.Magic.Next.Ripple.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.MagicOutline.Title',
    text: 'Site.Magic.Next.MagicOutline.Description',
    built: true,
  },
  { title: 'Site.Magic.Next.Pearl.Title', text: 'Site.Magic.Next.Pearl.Description', built: true },
  {
    title: 'Site.Magic.Next.LiquidGlass.Title',
    text: 'Site.Magic.Next.LiquidGlass.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.Shimmer.Title',
    text: 'Site.Magic.Next.Shimmer.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.Particles.Title',
    text: 'Site.Magic.Next.Particles.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.GlassPopups.Title',
    text: 'Site.Magic.Next.GlassPopups.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.PearlFocus.Title',
    text: 'Site.Magic.Next.PearlFocus.Description',
    built: true,
  },
  {
    title: 'Site.Magic.Next.ListeningOrb.Title',
    text: 'Site.Magic.Next.ListeningOrb.Description',
    built: true,
  },
] as const;

export function Magic() {
  const t = useMagicT();
  const site = useSiteT();
  const [listening, setListening] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [orbOn, setOrbOn] = useState(false);
  const [preset, setPreset] = useState<ParticlePreset>('confetti');
  const [ambient, setAmbient] = useState(false);
  const [intensity, setIntensity] = useState(1);
  const local = useRef<ParticlesHandle>(null);
  const mic = useMicLevel(orbOn);
  const voiceMic = useMicLevel(listening);

  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">
        {site('Site.Page.Magic.Title')}
      </h1>
      <p className="m-0 mb-2 text-[1.0625rem] text-mute">{t('Site.Magic.Description')}</p>

      <H2>{t('Site.Magic.Ripple.Title')}</H2>
      <Note>{t('Site.Magic.Ripple.Description')}</Note>
      <Stage className="flex flex-wrap items-center gap-3">
        <Button variant="primary" icon={<Check className="size-4" />}>
          {t('Site.Magic.Ripple.Primary.Action')}
        </Button>
        <Button icon={<Sparkles className="size-4" />}>
          {t('Site.Magic.Ripple.Secondary.Action')}
        </Button>
        <Button variant="ghost" icon={<Wand2 className="size-4" />}>
          {t('Site.Magic.Ripple.Ghost.Action')}
        </Button>
        <Button variant="pearl" icon={<Sparkles className="size-4" />}>
          {t('Site.Magic.Ripple.Pearl.Action')}
        </Button>
        <Button
          variant="primary"
          className="h-24 w-full sm:w-80"
          icon={<Sparkles className="size-4" />}
        >
          {t('Site.Magic.Ripple.Big.Action')}
        </Button>
      </Stage>

      <H2>{t('Site.Magic.Outline.Title')}</H2>
      <Note>{t('Site.Magic.Outline.Description')}</Note>
      <Stage>
        <div className="flex flex-wrap items-end gap-3">
          <Input
            className="min-w-48 flex-1"
            label={t('Site.Magic.Outline.Photo.Label')}
            placeholder={
              listening
                ? t('Site.Magic.Outline.Listening.Placeholder')
                : t('Site.Magic.Outline.Idle.Placeholder')
            }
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
            aria-label={
              listening ? t('Site.Magic.Outline.Stop.Label') : t('Site.Magic.Outline.Start.Label')
            }
            icon={listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            onClick={() => setListening((v) => !v)}
          >
            {listening ? t('Site.Magic.Outline.Stop.Action') : t('Site.Magic.Outline.Voice.Action')}
          </Button>
        </div>
      </Stage>

      <H2>{t('Site.Magic.Glass.Title')}</H2>
      <Note>{t('Site.Magic.Glass.Description')}</Note>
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
          <h3 className="m-0 mb-1 text-base font-semibold">{t('Site.Magic.Glass.Photos.Title')}</h3>
          <p className="m-0 mb-4 text-sm text-white/75">
            {t('Site.Magic.Glass.Photos.Description')}
          </p>
          <div className="flex gap-2">
            <Button variant="pearl" icon={<Check className="size-4" />}>
              {t('Site.Magic.Review.Action')}
            </Button>
            <Button variant="ghost" className="text-white hover:bg-white/15">
              {t('Site.Magic.Later.Action')}
            </Button>
          </div>
        </Glass>
      </div>

      <H2>{t('Site.Magic.Shimmer.Title')}</H2>
      <Note>{t('Site.Magic.Shimmer.Description')}</Note>
      <Stage className="flex flex-wrap items-center justify-between gap-4">
        <span className="apds-shimmer text-2xl font-bold tracking-tight">
          {t('Site.Magic.Shimmer.Sample.Text')}
        </span>
        <span className="apds-pearl rounded-full px-3 py-1 text-sm font-medium">
          {t('Site.Magic.Shimmer.New.State')}
        </span>
      </Stage>

      <H2>{t('Site.Magic.Particles.Title')}</H2>
      <Note>{t('Site.Magic.Particles.Description')}</Note>
      <Stage className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {PARTICLE_PRESETS.map((id) => (
            <Button
              key={id}
              variant={preset === id ? 'pearl' : 'secondary'}
              aria-pressed={preset === id}
              onClick={() => setPreset(id)}
            >
              {PARTICLE_DEFS[id].label}
            </Button>
          ))}
        </div>
        <div
          className="relative h-72 cursor-crosshair overflow-hidden rounded-apds bg-[#14112e]"
          onPointerDown={(e) => local.current?.burst(e.clientX, e.clientY)}
        >
          <Particles
            ref={local}
            preset={preset}
            active={ambient}
            follow={preset === 'stardust'}
            intensity={intensity}
          />
          <p className="pointer-events-none absolute bottom-3 left-4 m-0 text-sm text-white/70">
            {PARTICLE_DEFS[preset].use}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant={ambient ? 'pearl' : 'secondary'}
            aria-pressed={ambient}
            disabled={!PARTICLE_DEFS[preset].ambient}
            icon={<Wand2 className="size-4" />}
            onClick={() => setAmbient((v) => !v)}
          >
            {ambient
              ? t('Site.Magic.Particles.Mood.Stop.Action')
              : t('Site.Magic.Particles.Mood.Start.Action')}
          </Button>
          <Button
            variant="primary"
            icon={saved ? <Check className="size-4" /> : <PartyPopper className="size-4" />}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              particles.burst(preset, r.left + r.width / 2, r.top + r.height / 2, intensity);
              setSaved(true);
              window.setTimeout(() => setSaved(false), 1800);
            }}
          >
            {saved ? site('Site.Panel.Done.Action') : t('Site.Magic.Particles.Screen.Action')}
          </Button>
          <label className="flex min-w-48 flex-1 items-center gap-2 text-sm text-mute">
            {t('Site.Magic.Particles.Amount.Label')}
            <input
              type="range"
              min={0.4}
              max={2}
              step={0.1}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="flex-1"
            />
          </label>
        </div>
      </Stage>

      <H2>{t('Site.Magic.Popups.Title')}</H2>
      <Note>{t('Site.Magic.Popups.Description')}</Note>
      <Stage className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          icon={<Sparkles className="size-4" />}
          onClick={() => setDialog(true)}
        >
          {t('Site.Magic.Popups.Open.Action')}
        </Button>
        <Dropdown
          label={t('Site.Magic.Popups.Menu.Label')}
          icon={<Share2 className="size-4" />}
          items={[
            {
              id: 'copy',
              label: t('Site.Magic.Popups.Menu.CopyLink.Action'),
              icon: <Copy className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'share',
              label: t('Site.Magic.Popups.Menu.Share.Action'),
              icon: <Share2 className="size-4" />,
              onSelect: () => {},
            },
            {
              id: 'del',
              label: t('Site.Magic.Popups.Menu.Delete.Action'),
              icon: <Trash2 className="size-4" />,
              danger: true,
              onSelect: () => {},
            },
          ]}
        />
        <Input
          className="min-w-48 flex-1"
          label={t('Site.Magic.Popups.Focus.Label')}
          placeholder={t('Site.Magic.Popups.Focus.Placeholder')}
        />
      </Stage>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title={t('Site.Magic.Glass.Photos.Title')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(false)}>
              {t('Site.Magic.Later.Action')}
            </Button>
            <Button
              variant="pearl"
              icon={<Check className="size-4" />}
              onClick={() => setDialog(false)}
            >
              {t('Site.Magic.Review.Action')}
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-mute">{t('Site.Magic.Glass.Photos.Description')}</p>
      </Dialog>

      <H2>{t('Site.Magic.Orb.Title')}</H2>
      <Note>{t('Site.Magic.Orb.Description')}</Note>
      <Stage className="flex flex-wrap items-center gap-5">
        <ListeningOrb active={orbOn && !mic.error} getLevel={mic.getLevel} />
        <div className="flex flex-col items-start gap-2">
          <Button
            variant={orbOn ? 'pearl' : 'primary'}
            aria-pressed={orbOn}
            icon={orbOn ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            onClick={() => setOrbOn((v) => !v)}
          >
            {orbOn ? t('Site.Magic.Orb.Stop.Action') : t('Site.Magic.Orb.Listen.Action')}
          </Button>
          {mic.error && (
            <span className="text-sm text-bad">
              {mic.error === 'denied'
                ? t('Site.Magic.Orb.Denied.Error')
                : t('Site.Magic.Orb.Unavailable.Error')}
            </span>
          )}
        </div>
      </Stage>

      <H2>{t('Site.Magic.Next.Title')}</H2>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
        {NEXT.map((n) => (
          <div key={n.title} className="rounded-apds border border-line bg-panel p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-base font-semibold">{t(n.title)}</h3>
              <span className={`text-xs ${n.built ? 'text-ok' : 'text-mute'}`}>
                {n.built ? t('Site.Magic.Next.Built.State') : t('Site.Magic.Next.Upcoming.State')}
              </span>
            </div>
            <p className="m-0 mt-1 text-sm text-mute">{t(n.text)}</p>
          </div>
        ))}
      </div>

      <H2>{t('Site.Magic.Rules.Title')}</H2>
      <ul className="m-0 mt-2 list-disc pl-5 text-sm text-mute">
        <li>{t('Site.Magic.Rules.Answer.Description')}</li>
        <li>{t('Site.Magic.Rules.Color.Description')}</li>
        <li>{t('Site.Magic.Rules.Motion.Description')}</li>
        <li>{t('Site.Magic.Rules.OneAtATime.Description')}</li>
      </ul>
    </>
  );
}
