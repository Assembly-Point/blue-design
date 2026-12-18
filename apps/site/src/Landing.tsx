/**
 * Landing.tsx: the front page of the design system (/), a grid of live components you can touch.
 *
 * Where it lives: apps/site/src, the root route in router.tsx. Like shadcn/ui's site, the first
 * thing a visitor sees is the components themselves, not a description of them.
 * Problem: the old front page explained shapes in words. Visitors need to press, toggle and open
 * things to understand what Blue Design gives them.
 * What it does: one card per component family. Each card holds a working example with its own
 * state: pearl is a prop on any button, the outline wraps any field, shimmer marks a working state,
 * glass is a theme, and a popup blurs the page behind it.
 * Gotcha: every example uses the real @blue-design/ui components, so a change there shows here at once.
 * Text comes from catalog.landing.ts; no literal sentence lives in this file.
 */
import { Button, Dialog, Dropdown, Glass, Input, Outline, Shimmer } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
import { Check, Circle, Clock, Download, Mic, MicOff, Sparkles, Wand2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useLandingT } from './catalog.landing';

function Card({ title, link, children }: { title: string; link?: string; children: ReactNode }) {
  const t = useLandingT();
  return (
    <section className="flex flex-col gap-4 rounded-blue-design border border-line bg-panel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-base font-semibold">{title}</h2>
        {link && (
          <Link className="text-sm text-acc no-underline hover:underline" to={link}>
            {t('Site.Landing.Details.Action')}
          </Link>
        )}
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
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        {t('Site.Landing.Title')}
      </h1>
      <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{t('Site.Landing.Lead')}</p>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
        <Card title={t('Site.Landing.Card.Button')} link="/components">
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

        <Card title={t('Site.Landing.Card.Outline')}>
          <Outline active={voice}>
            <Input
              label={t('Site.Landing.Outline.Label')}
              placeholder={t('Site.Landing.Outline.Placeholder')}
            />
          </Outline>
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

        <Card title={t('Site.Landing.Card.Shimmer')}>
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

        <Card title={t('Site.Landing.Card.Glass')} link="/settings/appearance">
          <Glass className="p-4">
            <p className="m-0 text-sm font-medium">{t('Site.Landing.Glass.Title')}</p>
            <p className="m-0 mt-1 text-sm text-mute">{t('Site.Landing.Glass.Text')}</p>
          </Glass>
        </Card>

        <Card title={t('Site.Landing.Card.Popup')}>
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

        <Card title={t('Site.Landing.Card.Menu')} link="/components">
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

        <Card title={t('Site.Landing.Card.Particles')} link="/particles">
          <p className="m-0 text-sm text-mute">{t('Site.Landing.Particles.Text')}</p>
        </Card>
      </div>
    </>
  );
}
