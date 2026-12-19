/**
 * docs.layout.tsx: documentation and live farm demos of the grouping and tagging pieces of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: Accordion and Chip each had several ad hoc copies across packages; the page shows the shared one.
 * What it does: one entry per component (Accordion, Chip), each with its words, props and a farm demo.
 */
import { Accordion, Chip, ChipGroup } from '@blue-design/ui';
import { Leaf, Sprout } from 'lucide-react';
import { useState } from 'react';
import { FIELDS, L, VARIETIES } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

function AccordionDemo() {
  const lang = useLang();
  return (
    <Accordion
      type="single"
      defaultOpen={[VARIETIES[0]?.id ?? '']}
      className="max-w-md"
      items={VARIETIES.slice(0, 4).map((v) => ({
        id: v.id,
        title: v.name,
        icon: <Sprout className="size-4" />,
        meta: `${v.brix} Brix`,
        content: L(v.note, lang),
      }))}
    />
  );
}

function ChipDemo() {
  const x = useTx();
  const [on, setOn] = useState<string[]>(['f1']);
  const [tags, setTags] = useState(() => [x('Bio', 'Organic'), x('Irrigué', 'Irrigated')]);
  const flip = (id: string) =>
    setOn((cur) => (cur.includes(id) ? cur.filter((v) => v !== id) : [...cur, id]));
  return (
    <div className="flex flex-col gap-3">
      <ChipGroup label={x('Champs affichés', 'Fields shown')}>
        {FIELDS.slice(0, 4).map((f) => (
          <Chip
            key={f.id}
            icon={<Sprout />}
            pressed={on.includes(f.id)}
            onPressedChange={() => flip(f.id)}
          >
            {f.name}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label={x('Étiquettes', 'Tags')}>
        {tags.map((t) => (
          <Chip
            key={t}
            icon={<Leaf />}
            onRemove={() => setTags((cur) => cur.filter((v) => v !== t))}
            removeLabel={x(`Retirer ${t}`, `Remove ${t}`)}
          >
            {t}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}

export const LAYOUT_DOCS = [
  doc({
    name: 'Accordion',
    group: 'ui',
    what: {
      fr: 'Des sections empilées qui s’ouvrent et se ferment, une à la fois ou plusieurs.',
      en: 'Stacked sections that open and close, one at a time or several.',
    },
    use: {
      fr: 'Pour des réglages ou des détails qu’on consulte rarement. Ce qu’on lit toujours reste ouvert, hors de l’accordéon.',
      en: 'For settings or details people check now and then. What everyone reads stays outside, always open.',
    },
    props: [
      ['items', '{ id, title, content, icon?, meta?, disabled? }[]'],
      ['type', "'single' | 'multiple'", "'multiple'"],
      ['open', 'string[]'],
      ['defaultOpen', 'string[]', '[]'],
      ['onOpenChange', '(open: string[]) => void'],
    ],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'Les variétés, leur sucre et une note.',
      en: 'The varieties, their sugar and a note.',
    },
    Demo: AccordionDemo,
  }),
  doc({
    name: 'Chip',
    group: 'ui',
    aliases: ['ChipGroup'],
    what: {
      fr: 'Une petite étiquette arrondie qu’on active, qu’on retire, ou les deux.',
      en: 'A small rounded tag you switch on, remove, or both.',
    },
    use: {
      fr: 'Pour des filtres actifs, des choix multiples courts ou des étiquettes. Pour une étiquette fixe, utilisez Badge.',
      en: 'For active filters, short multiple choices or tags. For a fixed label, use Badge.',
    },
    props: [
      ['pressed', 'boolean'],
      ['onPressedChange', '(pressed: boolean) => void'],
      ['onRemove', '() => void'],
      ['removeLabel', 'string'],
      ['icon', 'ReactNode'],
      ['disabled', 'boolean', 'false'],
    ],
    variants: ['toggle', 'removable', 'static'],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'Les champs affichés sur la carte, et les étiquettes d’un champ.',
      en: 'The fields shown on the map, and the tags on a field.',
    },
    Demo: ChipDemo,
  }),
];
