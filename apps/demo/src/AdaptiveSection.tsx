/**
 * AdaptiveSection.tsx: the "adaptive performance" block of the demo, showing the device-aware mode live.
 *
 * Where it lives: apps/demo/src, one section of the Showcase page at /design/demo.
 * Problem: APDS switches to economy mode on weak devices (low memory, battery saver, slow network,
 * reduced motion). A developer needs to see what that changes, and to flip it, without a real
 * weak phone.
 * What it does: shows the current performance profile as plain numbers (pixel ratio, shadows,
 * target fps, particles), a button to toggle economy mode, and a device simulator that fakes a
 * weak device so every effect can be checked on a fast laptop.
 * Gotcha: the user's own choice always wins over the detected mode, so a forced "full" stays full.
 */
import '@apds/adaptive/adaptive.css';
import {
  AdaptivePerformancePanel,
  DeviceSimulator,
  EconomyBadge,
  EconomyButton,
  usePerfProfile,
} from '@apds/adaptive';

/** What the current mode changes, as numbers other packages read through perfProfile(). */
function ProfileCard() {
  const p = usePerfProfile();
  const rows: [string, string][] = [
    ['Pixel ratio cap', String(p.pixelRatioCap)],
    ['Shadows', p.shadows ? 'on' : 'off'],
    ['Ambient occlusion', p.ao ? 'on' : 'off'],
    ['Anti-aliasing', p.aa],
    ['Target fps', String(p.targetFps)],
    ['Particles', `${Math.round(p.particles * 100)}%`],
    ['Animation scale', String(p.animationScale)],
    ['3D frame loop', p.threeFrameloop],
    ['Chart animation', p.chartAnimation ? 'on' : 'off'],
    ['Polling interval', `x${p.pollingMultiplier}`],
  ];
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-mute">{k}</dt>
          <dd className="m-0 font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Things economy visibly changes: a looping spinner, a blurred glass card and a shadowed card. */
function Preview() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className="size-10 animate-spin rounded-full border-4 border-line border-t-acc"
        data-perf-loop
        aria-hidden
      />
      <div
        className="rounded-apds border border-line p-4 text-sm"
        style={{
          background: 'color-mix(in srgb, var(--ap-surface) 60%, transparent)',
          backdropFilter: 'blur(var(--ap-backdrop-blur))',
          boxShadow: '0 8px 24px rgb(0 0 0 / 0.35)',
        }}
      >
        Glass card: blur and shadow
      </div>
      <div className="rounded-apds bg-acc-solid px-3 py-2 text-sm text-acc-fg transition-transform duration-500 hover:translate-x-2">
        Transition
      </div>
    </div>
  );
}

export function AdaptiveSection() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <EconomyButton />
        <EconomyBadge />
        <DeviceSimulator />
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <AdaptivePerformancePanel />
        <div className="flex min-w-64 flex-1 flex-col gap-4">
          <Preview />
          <ProfileCard />
        </div>
      </div>
    </div>
  );
}
