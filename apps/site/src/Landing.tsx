/**
 * Landing.tsx: the front page (/), a component first view of the design system.
 *
 * Where it lives: apps/site/src, mounted at the root route.
 * Problem: a visitor should see how the system is used, not a story about a product. The page therefore follows
 * the design workflow (styles, elements, components, screens) and lets each component explain itself.
 * What it does: a title and lead, the four workflow steps as links, a grid of live components (each card says what
 * the component is for and links to its page), and one complete example screen, the dashboard.
 * Gotcha: only the sample data is about blueberries (the dashboard and the card texts). Every title and label
 * describes the design, so a new screen should name the component it shows, not the farm task it pretends to do.
 */
import { Button, Dialog, Dropdown, Glass, Input, Shimmer, Skeleton } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import {
  Blocks,
  Check,
  Circle,
  Clock,
  Download,
  LayoutTemplate,
  type LucideIcon,
  Mic,
  MicOff,
  Palette,
  Shapes,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { lazy, type ReactNode, Suspense, useState } from 'react';
import { useLandingT } from './catalog.landing';
import { Ds } from './farm/xray';

// The sample dashboard sits at the bottom of the page and pulls in the charts: it loads after the first paint.
const Dashboard = lazy(() => import('./farm/Dashboard').then((m) => ({ default: m.Dashboard })));

const H2 = ({ id, children }: { id: string; children: ReactNode }) => (
  <h2 id={id} className="m-0 text-[clamp(1.25rem,3vw,1.625rem)] font-bold tracking-tight">
    {children}
  </h2>
);

const LINK =
  'inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line px-3.5 text-sm font-semibold text-acc no-underline hover:border-acc';

/** The four steps of the design workflow, each one a page. */
const STEPS: {
  id: 'Styles' | 'Elements' | 'Components' | 'Screens';
  to: string;
  Icon: LucideIcon;
}[] = [
  { id: 'Styles', to: '/settings/appearance', Icon: Palette },
  { id: 'Elements', to: '/elements', Icon: Shapes },
  { id: 'Components', to: '/components', Icon: Blocks },
  { id: 'Screens', to: '/section/farm', Icon: LayoutTemplate },
];

/** One component on the page: its name, what it is for, the live thing, and a link to its page. */
function Card({
  title,
  what,
  link,
  children,
}: {
  title: string;
  what: string;
  link?: string;
  children: ReactNode;
}) {
  const t = useLandingT();
  return (
    <section className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-5">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="m-0 text-base font-semibold">{title}</h3>
          {link && (
            <Link
              aria-label={t('Site.Landing.Details.For', { title })}
              className="text-sm text-acc no-underline hover:underline"
              to={link}
            >
              {t('Site.Landing.Details.Action')}
            </Link>
          )}
        </div>
        <p className="m-0 text-sm text-mute">{what}</p>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-3">{children}</div>
    </section>
  );
}

export function Landing() {
  const t = useLandingT();
  const [pearl, setPearl] = useState(false);
  const [voice, setVoice] = useState(false);
  const [working, setWorking] = useState(false);
  const [popup, setPopup] = useState(false);

  return (
    <div className="flex flex-col gap-14">
      <header>
        <h1 className="m-0 mb-2 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
          {t('Site.Landing.Title')}
        </h1>
        <p className="m-0 max-w-[48rem] text-[1.0625rem] text-mute">{t('Site.Landing.Lead')}</p>
      </header>

      <section aria-labelledby="landing-workflow" className="flex flex-col gap-4">
        <div className="max-w-[48rem]">
          <H2 id="landing-workflow">{t('Site.Landing.Workflow.Title')}</H2>
          <p className="m-0 mt-2 text-mute">{t('Site.Landing.Workflow.Text')}</p>
        </div>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5 p-0">
          {STEPS.map(({ id, to, Icon }, i) => (
            <li key={id}>
              <Link
                to={to}
                className="flex h-full flex-col gap-2 rounded-blue-design border border-line bg-panel p-5 text-fg no-underline hover:border-acc"
              >
                <span className="flex items-center gap-2 text-sm text-mute">
                  <Icon className="size-5 text-acc" aria-hidden />
                  <span className="tabular-nums">{i + 1}</span>
                </span>
                <span className="font-semibold">{t(`Site.Landing.Step.${id}.Title`)}</span>
                <span className="text-sm text-mute">{t(`Site.Landing.Step.${id}.Text`)}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="landing-components" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-[48rem]">
            <H2 id="landing-components">{t('Site.Landing.Components.Title')}</H2>
            <p className="m-0 mt-2 text-mute">{t('Site.Landing.Components.Text')}</p>
          </div>
          <Link to="/components" className={LINK}>
            <Blocks className="size-4" aria-hidden />
            {t('Site.Landing.Components.All.Action')}
          </Link>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
          <Card
            title={t('Site.Landing.Card.Button.Title')}
            what={t('Site.Landing.Card.Button.What')}
            link="/components"
          >
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon={<Check className="size-4" />}>
                {t('Site.Landing.Button.Primary')}
              </Button>
              <Button icon={<Download className="size-4" />}>
                {t('Site.Landing.Button.Secondary')}
              </Button>
              <Button variant="ghost" icon={<Wand2 className="size-4" />}>
                {t('Site.Landing.Button.Ghost')}
              </Button>
            </div>
            <Button
              pearl={pearl}
              aria-pressed={pearl}
              icon={<Sparkles className="size-4" />}
              onClick={() => setPearl((v) => !v)}
            >
              {pearl ? t('Site.Landing.Button.Pearl.On') : t('Site.Landing.Button.Pearl.Off')}
            </Button>
          </Card>

          <Card
            title={t('Site.Landing.Card.Outline.Title')}
            what={t('Site.Landing.Card.Outline.What')}
          >
            {/* Input draws the pearl ring around the field box itself. Wrapping the whole Input in an
                Outline would ring the label above it too, and the ring sat offset from the field. */}
            <Input
              outline={voice}
              label={t('Site.Landing.Outline.Label')}
              placeholder={t('Site.Landing.Outline.Placeholder')}
            />
            <Button
              aria-pressed={voice}
              aria-label={
                voice ? t('Site.Landing.Voice.Stop.Label') : t('Site.Landing.Voice.Start.Label')
              }
              variant={voice ? 'primary' : 'secondary'}
              icon={voice ? <MicOff className="size-4" /> : <Mic className="size-4" />}
              onClick={() => setVoice((v) => !v)}
            >
              {voice ? t('Site.Landing.Voice.Stop.Action') : t('Site.Landing.Voice.Start.Action')}
            </Button>
          </Card>

          <Card
            title={t('Site.Landing.Card.Shimmer.Title')}
            what={t('Site.Landing.Card.Shimmer.What')}
          >
            <p className="m-0 text-xl font-bold tracking-tight">
              <Shimmer active={working}>
                {working ? t('Site.Landing.Shimmer.Working') : t('Site.Landing.Shimmer.Done')}
              </Shimmer>
            </p>
            <Button
              aria-pressed={working}
              icon={<Wand2 className="size-4" />}
              onClick={() => setWorking((v) => !v)}
            >
              {working
                ? t('Site.Landing.Shimmer.Finish.Action')
                : t('Site.Landing.Shimmer.Start.Action')}
            </Button>
          </Card>

          <Card
            title={t('Site.Landing.Card.Glass.Title')}
            what={t('Site.Landing.Card.Glass.What')}
            link="/settings/appearance"
          >
            <Glass className="p-4">
              <p className="m-0 text-sm font-medium">{t('Site.Landing.Glass.Title')}</p>
              <p className="m-0 mt-1 text-sm text-mute">{t('Site.Landing.Glass.Text')}</p>
            </Glass>
          </Card>

          <Card title={t('Site.Landing.Card.Popup.Title')} what={t('Site.Landing.Card.Popup.What')}>
            <p className="m-0 text-sm text-mute">{t('Site.Landing.Popup.Text')}</p>
            <Button
              variant="primary"
              icon={<Circle className="size-4" />}
              onClick={() => setPopup(true)}
            >
              {t('Site.Landing.Popup.Open.Action')}
            </Button>
            <Dialog
              open={popup}
              onClose={() => setPopup(false)}
              title={t('Site.Landing.Popup.Title')}
              footer={
                <>
                  <Button
                    variant="ghost"
                    icon={<Clock size={14} aria-hidden />}
                    onClick={() => setPopup(false)}
                  >
                    {t('Site.Landing.Popup.Later.Action')}
                  </Button>
                  <Button
                    variant="primary"
                    icon={<Check className="size-4" />}
                    onClick={() => setPopup(false)}
                  >
                    {t('Site.Landing.Popup.Review.Action')}
                  </Button>
                </>
              }
            >
              <p className="m-0 text-sm text-mute">{t('Site.Landing.Popup.Body')}</p>
            </Dialog>
          </Card>

          <Card
            title={t('Site.Landing.Card.Menu.Title')}
            what={t('Site.Landing.Card.Menu.What')}
            link="/components"
          >
            <Dropdown
              label={t('Site.Landing.Menu.Label')}
              icon={<Circle className="size-4" />}
              items={[
                {
                  id: 'a',
                  label: t('Site.Landing.Menu.First'),
                  icon: <Circle className="size-4" />,
                  onSelect: () => {},
                },
                {
                  id: 'b',
                  label: t('Site.Landing.Menu.Second'),
                  icon: <Circle className="size-4" />,
                  onSelect: () => {},
                },
              ]}
            />
          </Card>

          <Card
            title={t('Site.Landing.Card.Particles.Title')}
            what={t('Site.Landing.Card.Particles.What')}
            link="/particles"
          >
            <p className="m-0 text-sm text-mute">{t('Site.Landing.Particles.Text')}</p>
          </Card>
        </div>
      </section>

      <section aria-labelledby="landing-screen" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-[48rem]">
            <H2 id="landing-screen">{t('Site.Landing.Screen.Title')}</H2>
            <p className="m-0 mt-2 text-mute">{t('Site.Landing.Screen.Text')}</p>
          </div>
          <Link to="/section/farm" className={LINK}>
            <LayoutTemplate className="size-4" aria-hidden />
            {t('Site.Landing.Screen.All.Action')}
          </Link>
        </div>
        <Ds name="Dashboard">
          <Suspense fallback={<Skeleton height="40rem" className="rounded-blue-design-md" />}>
            <Dashboard />
          </Suspense>
        </Ds>
      </section>
    </div>
  );
}
