import '@blue-design/adaptive/adaptive.css';
import {
  AdaptivePerformancePanel,
  DeviceSimulator,
  EconomyBadge,
  EconomyButton,
  usePerfProfile,
} from '@blue-design/adaptive';
import { useAppT } from './catalog.app';

/** What the current mode changes, as numbers other packages read through perfProfile(). */
function ProfileCard() {
  const p = usePerfProfile();
  const t = useAppT();
  const onOff = (v: boolean) =>
    v ? t('Demo.Adaptive.Profile.On.Label') : t('Demo.Adaptive.Profile.Off.Label');
  const rows: [string, string][] = [
    [t('Demo.Adaptive.Profile.PixelRatio.Label'), String(p.pixelRatioCap)],
    [t('Demo.Adaptive.Profile.Shadows.Label'), onOff(p.shadows)],
    [t('Demo.Adaptive.Profile.Ao.Label'), onOff(p.ao)],
    [t('Demo.Adaptive.Profile.Aa.Label'), p.aa],
    [t('Demo.Adaptive.Profile.TargetFps.Label'), String(p.targetFps)],
    [t('Demo.Adaptive.Profile.Particles.Label'), `${Math.round(p.particles * 100)}%`],
    [t('Demo.Adaptive.Profile.AnimationScale.Label'), String(p.animationScale)],
    [t('Demo.Adaptive.Profile.FrameLoop.Label'), p.threeFrameloop],
    [t('Demo.Adaptive.Profile.ChartAnimation.Label'), onOff(p.chartAnimation)],
    [t('Demo.Adaptive.Profile.PollingInterval.Label'), `x${p.pollingMultiplier}`],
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
  const t = useAppT();
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className="size-10 motion-safe:animate-spin rounded-full border-4 border-line border-t-acc"
        data-perf-loop
        aria-hidden
      />
      <div
        className="rounded-blue-design border border-line p-4 text-sm"
        style={{
          background: 'color-mix(in srgb, var(--ap-surface) 60%, transparent)',
          backdropFilter: 'blur(var(--ap-backdrop-blur))',
          boxShadow: '0 8px 24px rgb(0 0 0 / 0.35)',
        }}
      >
        {t('Demo.Adaptive.Preview.Glass.Text')}
      </div>
      <div className="rounded-blue-design bg-acc-solid px-3 py-2 text-sm text-acc-fg transition-transform duration-500 hover:translate-x-2">
        {t('Demo.Adaptive.Preview.Transition.Text')}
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
