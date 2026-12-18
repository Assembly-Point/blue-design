/**
 * DocsDemo.tsx: the Documents demo, a sample handbook (blueberry farm) as an editable document.
 *
 * Where it lives: apps/site/src/demo, the /demo/docs route (and the Documents card of the farm pages).
 * Problem: the handbook says it is written with the components it describes. This page proves it: the
 * rule-one callout, then a Markdown-like handbook you can edit, with its outline beside it.
 * What it does: the outline lists the headings of the text; picking one selects that line in the editor.
 * Edits are kept on the device through registerKey, so they survive a reload and "delete my data" finds them;
 * until you type, the text follows the language of the site. It stacks on phones: outline above the text.
 * Gotcha: the seed is sample data built from farm/domain.ts (the pie figures come from PIES), never typed twice.
 */
import { registerKey } from '@blue-design/core/storage';
import { Badge, Button, cn, Textarea } from '@blue-design/ui';
import { RotateCcw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useHandbookT } from '../catalog.handbook';
import { DogfoodCallout } from '../DocBits';
import { PIES } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { outline } from './workModel';

/** The edited handbook, or null while the sample text is shown. */
const handbook = registerKey<string | null>({
  key: 'apds:site:handbook-doc',
  version: 1,
  label: 'Handbook document (Documents demo)',
  fallback: null,
  format: 'json',
});

const classic = PIES.find((p) => p.id === 'classic');
const pie = `${classic?.berriesG ?? 650}`;
const bake = `${classic?.minutes ?? 55}`;
const temp = `${classic?.tempC ?? 205}`;

const SEED = {
  fr: `# Manuel du cultivateur
Texte d’exemple (une bleuetière à Saint-Félicien). C’est un vrai document : modifiez-le, le plan suit.

## Règle numéro un
Biscuit goûte une baie de chaque lot avant l’expédition (voir l’encadré plus haut). Un lot qui ne passe pas Biscuit ne part pas.

## Avant la cueillette
Vérifiez le pH du sol (visez 4,5 à 5,0) et l’humidité du rang.
### Les caisses
Une caisse pleine pèse environ 10 kg. Jamais plus de trois caisses empilées.

## Pendant la cueillette
Suivez le rythme des variétés : Duke tôt, Bluecrop au milieu, Liberty en dernier.

## Nuit de gel
Si une alerte sonne, confirmez le champ et la durée, puis lancez l’aspersion.

## Les tartes
La tarte classique demande ${pie} g de baies, ${bake} minutes à ${temp} °C.
`,
  en: `# Grower’s handbook
Sample text (a blueberry farm in Saint-Félicien). It is a real document: edit it and the outline follows.

## Rule one
Biscuit tastes one berry from every batch before it ships (see the callout above). A batch that does not pass Biscuit does not leave.

## Before picking
Check the soil pH (aim for 4.5 to 5.0) and the row moisture.
### The crates
A full crate weighs about 10 kg. Never more than three crates stacked.

## During picking
Follow the rhythm of the varieties: Duke early, Bluecrop mid-season, Liberty last.

## Frost night
If an alert rings, confirm the field and the duration, then start the sprinklers.

## The pies
The classic pie takes ${pie} g of berries, ${bake} minutes at ${temp} °C.
`,
};

/** Character offset where a 0-based line starts. */
function lineOffset(text: string, line: number): number {
  return text.split('\n').slice(0, line).join('\n').length + (line > 0 ? 1 : 0);
}

export function DocsDemo() {
  const t = useHandbookT();
  const lang = useLang();
  const [edited, setEdited] = useState<string | null>(() => handbook.get());
  const text = edited ?? SEED[lang];
  const editor = useRef<HTMLTextAreaElement>(null);
  const headings = useMemo(() => outline(text), [text]);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean).length, [text]);

  const change = (next: string) => {
    setEdited(next);
    handbook.set(next);
  };
  const reset = () => {
    setEdited(null);
    handbook.remove();
  };
  const jump = (line: number) => {
    const el = editor.current;
    if (!el) return;
    const start = lineOffset(text, line);
    const end = start + (text.split('\n')[line]?.length ?? 0);
    el.focus();
    el.setSelectionRange(start, end);
  };

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">{t('Site.Handbook.Demo.Title')}</h1>
        <span className="flex flex-wrap items-center gap-2 text-xs text-mute">
          {edited !== null ? (
            <Badge tone="accent">{t('Site.Handbook.Demo.Edited.Label')}</Badge>
          ) : null}
          {t('Site.Handbook.Demo.Sample.Label')} ·{' '}
          {t('Site.Handbook.Demo.Words.Count', { count: words })}
        </span>
      </header>

      <DogfoodCallout />

      <div className="grid gap-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <nav aria-label={t('Site.Handbook.Demo.Outline.Title')} className="flex flex-col gap-1">
          <h2 className="text-sm font-semibold opacity-80">
            {t('Site.Handbook.Demo.Outline.Title')}
          </h2>
          {headings.length === 0 ? (
            <p className="text-sm opacity-70">{t('Site.Handbook.Demo.Outline.Empty')}</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {headings.map((h) => (
                <li key={h.line}>
                  <button
                    type="button"
                    onClick={() => jump(h.line)}
                    style={{ paddingLeft: `${(h.level - 1) * 0.75 + 0.5}rem` }}
                    className={cn(
                      'min-h-9 w-full rounded py-1 pr-2 text-left text-sm hover:bg-current/5',
                      h.level === 1 && 'font-semibold',
                    )}
                  >
                    {h.text}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>

        <div className="flex flex-col gap-2">
          <Ds name="Textarea">
            <Textarea
              ref={editor}
              label={t('Site.Handbook.Demo.Body.Label')}
              value={text}
              onChange={(e) => change(e.target.value)}
              rows={16}
              spellCheck
              className="[&_textarea]:min-h-72 [&_textarea]:leading-relaxed"
            />
          </Ds>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              icon={<RotateCcw aria-hidden />}
              disabled={edited === null}
              onClick={reset}
            >
              {t('Site.Handbook.Demo.Reset.Action')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
