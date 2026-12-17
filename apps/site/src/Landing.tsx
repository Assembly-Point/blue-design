/**
 * Landing.tsx: the front page of the design system (/), a grid of live components you can touch.
 *
 * Where it lives: apps/site/src, the root route in router.tsx. Like shadcn/ui's site, the first
 * thing a visitor sees is the components themselves, not a description of them.
 * Problem: the old front page explained shapes in words. Visitors need to press, toggle and open
 * things to understand what APDS gives them.
 * What it does: one card per component family. Each card holds a working example with its own
 * state: pearl is a prop on any button, the outline wraps any field, shimmer marks a working state,
 * glass is a theme, and a popup blurs the page behind it.
 * Gotcha: every example uses the real @apds/ui components, so a change there shows here at once.
 */
import { Button, Dialog, Dropdown, Glass, Input, Outline, Shimmer } from '@apds/ui';
import { Check, Circle, Download, Mic, MicOff, Sparkles, Wand2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

function Card({ title, link, children }: { title: string; link?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-apds border border-line bg-panel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-base font-semibold">{title}</h2>
        {link && (
          <a className="text-sm text-acc no-underline hover:underline" href={link}>
            Details
          </a>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-3">{children}</div>
    </section>
  );
}

export function Landing() {
  const [pearl, setPearl] = useState(false);
  const [voice, setVoice] = useState(false);
  const [working, setWorking] = useState(false);
  const [popup, setPopup] = useState(false);

  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        Assembly Point Design System
      </h1>
      <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">
        Buttons, fields, popups and effects, all live. Press them, change them, and see the theme
        follow.
      </p>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
        <Card title="Button" link="/components">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={<Check className="size-4" />}>
              Primary
            </Button>
            <Button icon={<Download className="size-4" />}>Secondary</Button>
            <Button variant="ghost" icon={<Wand2 className="size-4" />}>
              Ghost
            </Button>
          </div>
          <Button
            pearl={pearl}
            aria-pressed={pearl}
            icon={<Sparkles className="size-4" />}
            onClick={() => setPearl((v) => !v)}
          >
            {pearl ? 'Pearl on' : 'Pearl off'}
          </Button>
        </Card>

        <Card title="Outline">
          <Outline active={voice}>
            <Input label="Describe the photo" placeholder="Type or use your voice" />
          </Outline>
          <Button
            aria-pressed={voice}
            aria-label={voice ? 'Stop voice' : 'Start voice'}
            variant={voice ? 'primary' : 'secondary'}
            icon={voice ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            onClick={() => setVoice((v) => !v)}
          >
            {voice ? 'Stop' : 'Voice'}
          </Button>
        </Card>

        <Card title="Shimmer">
          <p className="m-0 text-xl font-bold tracking-tight">
            <Shimmer active={working}>{working ? 'Writing your description' : 'Done'}</Shimmer>
          </p>
          <Button
            aria-pressed={working}
            icon={<Wand2 className="size-4" />}
            onClick={() => setWorking((v) => !v)}
          >
            {working ? 'Finish' : 'Start working'}
          </Button>
        </Card>

        <Card title="Glass" link="/settings/appearance">
          <Glass className="p-4">
            <p className="m-0 text-sm font-medium">Photo metadata</p>
            <p className="m-0 mt-1 text-sm text-mute">
              Glass is a theme: pick the Glass skin to see it on every panel.
            </p>
          </Glass>
        </Card>

        <Card title="Popup and blur">
          <p className="m-0 text-sm text-mute">
            Popups open over the page and blur what is behind them, in every theme.
          </p>
          <Button
            variant="primary"
            icon={<Circle className="size-4" />}
            onClick={() => setPopup(true)}
          >
            Open a popup
          </Button>
          <Dialog
            open={popup}
            onClose={() => setPopup(false)}
            title="Photo metadata"
            footer={
              <>
                <Button variant="ghost" onClick={() => setPopup(false)}>
                  Later
                </Button>
                <Button
                  variant="primary"
                  icon={<Check className="size-4" />}
                  onClick={() => setPopup(false)}
                >
                  Review
                </Button>
              </>
            }
          >
            <p className="m-0 text-sm text-mute">12 photos described. 3 waiting for you.</p>
          </Dialog>
        </Card>

        <Card title="Menu" link="/components">
          <Dropdown
            label="Menu"
            icon={<Circle className="size-4" />}
            items={[
              { id: 'a', label: 'First', icon: <Circle className="size-4" />, onSelect: () => {} },
              { id: 'b', label: 'Second', icon: <Circle className="size-4" />, onSelect: () => {} },
            ]}
          />
        </Card>

        <Card title="Particles" link="/particles">
          <p className="m-0 text-sm text-mute">
            Sparkles, confetti, fireflies, bubbles and embers. One system, local or full screen.
          </p>
        </Card>
      </div>
    </>
  );
}
