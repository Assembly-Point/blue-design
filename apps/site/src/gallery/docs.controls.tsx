/**
 * docs.controls.tsx: documentation and live farm demos of the form and action controls of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: a prop table alone does not show a Button; a screenshot is not alive.
 * What it does: one entry per control (Button, Dropdown, Input, Textarea, Checkbox, Switch, Slider, ColorPicker),
 * each with its words, props and a demo that speaks farm ("Water the bushes").
 */
import {
  Button,
  Checkbox,
  ColorPicker,
  Dropdown,
  Input,
  Slider,
  Switch,
  Textarea,
} from '@blue-design/ui';
import { CloudSun, Droplets, FlaskConical, Scissors, Sprout, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FIELDS } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

function ButtonDemo() {
  const x = useTx();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="primary" icon={<Droplets className="size-4" />}>
        {x('Arroser les buissons', 'Water the bushes')}
      </Button>
      <Button icon={<CloudSun className="size-4" />}>
        {x('Noter la météo', 'Log the weather')}
      </Button>
      <Button variant="ghost" icon={<Scissors className="size-4" />}>
        {x('Sauter la rangée 4', 'Skip row 4')}
      </Button>
      <Button variant="danger" icon={<Trash2 className="size-4" />}>
        {x('Arracher le plant malade', 'Pull the diseased bush')}
      </Button>
      <Button
        icon={<Sprout className="size-4" />}
        loading={busy}
        onClick={() => {
          setBusy(true);
          window.setTimeout(() => setBusy(false), 1400);
        }}
      >
        {x('Planter un rang', 'Plant a row')}
      </Button>
    </div>
  );
}

function DropdownDemo() {
  const x = useTx();
  const lang = useLang();
  const [picked, setPicked] = useState(FIELDS[0]?.name ?? '');
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Dropdown
        label={x('Champ', 'Field')}
        icon={<Sprout className="size-4" />}
        items={FIELDS.map((f) => ({
          id: f.id,
          label: f.name,
          icon: <Sprout className="size-4" />,
          onSelect: () => setPicked(f.name),
        }))}
      />
      <span className="text-sm text-mute" lang={lang}>
        {picked}
      </span>
    </div>
  );
}

function InputDemo() {
  const x = useTx();
  const [ph, setPh] = useState('6.4');
  const bad = Number(ph.replace(',', '.')) > 5.5;
  return (
    <div className="grid max-w-sm gap-3">
      <Input
        label={x('pH du sol, Champ du Ruisseau', 'Soil pH, Champ du Ruisseau')}
        icon={<FlaskConical className="size-4" />}
        value={ph}
        inputMode="decimal"
        onChange={(e) => setPh(e.target.value)}
        error={
          bad
            ? x(
                'Un bleuet veut un pH sous 5,5. Ajoutez du soufre.',
                'Blueberries want a pH under 5.5. Add sulphur.',
              )
            : undefined
        }
      />
    </div>
  );
}

function TextareaDemo() {
  const x = useTx();
  const [note, setNote] = useState(
    x(
      'Floraison hâtive à l’ouest, surveiller le gel.',
      'Early flowering on the west side, watch for frost.',
    ),
  );
  return (
    <div className="max-w-md">
      <Textarea
        label={x('Note du champ', 'Field note')}
        value={note}
        maxLength={140}
        showCount
        onChange={(e) => setNote(e.target.value)}
      />
    </div>
  );
}

function CheckboxDemo() {
  const x = useTx();
  const [nets, setNets] = useState(true);
  const [rows, setRows] = useState([true, false, false]);
  const names = [1, 2, 3];
  const all = rows.every(Boolean);
  const some = rows.some(Boolean);
  return (
    <div className="grid gap-3">
      <Checkbox
        label={x('Filets contre les étourneaux posés', 'Starling nets are up')}
        description={x('Champ du Ruisseau, rangs 1 à 12', 'Champ du Ruisseau, rows 1 to 12')}
        checked={nets}
        onChange={setNets}
      />
      <Checkbox
        label={x('Toutes les rangées cueillies', 'All rows picked')}
        checked={all}
        indeterminate={some && !all}
        onChange={(v) => setRows(rows.map(() => v))}
      />
      {names.map((n, i) => (
        <div key={n} className="ml-6">
          <Checkbox
            label={x(`Rangée ${n}`, `Row ${n}`)}
            checked={rows[i] ?? false}
            onChange={(v) => setRows(rows.map((old, j) => (j === i ? v : old)))}
          />
        </div>
      ))}
    </div>
  );
}

function SwitchDemo() {
  const x = useTx();
  const [drip, setDrip] = useState(true);
  const [frost, setFrost] = useState(false);
  return (
    <div className="grid gap-3 text-sm">
      <div className="flex items-center gap-3">
        <Switch
          checked={drip}
          onChange={setDrip}
          label={x('Irrigation goutte à goutte', 'Drip irrigation')}
        />
        {x('Irrigation goutte à goutte', 'Drip irrigation')}
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={frost} onChange={setFrost} label={x('Alerte de gel', 'Frost alert')} />
        {x('Alerte de gel', 'Frost alert')}
      </div>
    </div>
  );
}

function SliderDemo() {
  const x = useTx();
  const [min, setMin] = useState(25);
  return (
    <div className="max-w-sm">
      <Slider
        label={x('Durée d’irrigation', 'Irrigation time')}
        icon={<Droplets className="size-4" />}
        value={min}
        min={5}
        max={90}
        step={5}
        onChange={setMin}
        format={(v) => `${v} min`}
      />
    </div>
  );
}

function ColorPickerDemo() {
  const x = useTx();
  const [hex, setHex] = useState('#3b4cc0');
  return (
    <ColorPicker
      label={x('Couleur de maturité', 'Ripeness colour')}
      value={hex}
      onChange={setHex}
      suggestions={['#8bbf4a', '#d98a9a', '#6a5acd', '#3b4cc0', '#1c2a5e']}
    />
  );
}

export const CONTROL_DOCS = [
  doc({
    name: 'Button',
    group: 'ui',
    what: {
      fr: 'L’action principale de toute page. Quatre variantes, toujours une icône, un état de chargement qui garde la largeur.',
      en: 'The action of every page. Four variants, always an icon, and a loading state that keeps its width.',
    },
    props: [
      ['variant', "'primary' | 'secondary' | 'ghost' | 'danger'", "'secondary'"],
      ['icon', 'ReactNode'],
      ['loading', 'boolean', 'false'],
      ['pearl', 'boolean', 'false'],
    ],
    variants: ['primary', 'secondary', 'ghost', 'danger'],
    states: ['loading', 'disabled'],
    app: '/app/operations',
    where: {
      fr: 'Chaque geste de la ferme : arroser, noter, sauter, arracher.',
      en: 'Every farm gesture: water, log, skip, pull.',
    },
    Demo: ButtonDemo,
  }),
  doc({
    name: 'Dropdown',
    group: 'ui',
    what: {
      fr: 'Un menu d’actions ou de choix qui s’ouvre sous un bouton. Chaque ligne porte une icône.',
      en: 'A menu of actions or choices that opens under a button. Every row carries an icon.',
    },
    props: [
      ['label', 'string'],
      ['icon', 'ReactNode'],
      ['items', 'DropdownItem[]'],
      ['align', "'left' | 'right'", "'left'"],
    ],
    states: ['empty'],
    app: '/app/operations',
    where: {
      fr: 'Choisir le champ sur lequel travailler.',
      en: 'Pick the field to work on.',
    },
    Demo: DropdownDemo,
  }),
  doc({
    name: 'Input',
    group: 'ui',
    what: {
      fr: 'Un champ de saisie avec son étiquette, une icône et un message d’erreur qui explique quoi faire.',
      en: 'A text field with its label, an icon and an error message that says what to do.',
    },
    props: [
      ['label', 'string'],
      ['icon', 'ReactNode'],
      ['error', 'string'],
      ['outline', 'boolean', 'false'],
      ['trailing', 'ReactNode'],
    ],
    variants: ['text', 'email', 'search', 'password'],
    states: ['error', 'disabled'],
    app: '/app/devices',
    where: {
      fr: 'Le pH du sol : au-dessus de 5,5, le champ le dit.',
      en: 'Soil pH: above 5.5 the field tells you.',
    },
    Demo: InputDemo,
  }),
  doc({
    name: 'Textarea',
    group: 'ui',
    what: {
      fr: 'Un champ multiligne avec compteur de caractères facultatif.',
      en: 'A multi-line field with an optional character counter.',
    },
    props: [
      ['label', 'string'],
      ['error', 'string'],
      ['showCount', 'boolean', 'false'],
      ['maxLength', 'number'],
    ],
    states: ['error', 'disabled'],
    app: '/app/journal',
    where: {
      fr: 'Les notes de terrain du journal de champ.',
      en: 'The notes in the field journal.',
    },
    Demo: TextareaDemo,
  }),
  doc({
    name: 'Checkbox',
    group: 'ui',
    what: {
      fr: 'Une case avec étiquette, description liée et état mixte pour un parent partiellement coché.',
      en: 'A box with a label, a linked description and a mixed state for a partly checked parent.',
    },
    props: [
      ['label', 'string'],
      ['description', 'string'],
      ['error', 'string'],
      ['indeterminate', 'boolean', 'false'],
      ['onChange', '(checked: boolean) => void'],
    ],
    states: ['error', 'disabled'],
    app: '/app/operations',
    where: {
      fr: 'La liste de cueillette, rangée par rangée.',
      en: 'The picking list, row by row.',
    },
    Demo: CheckboxDemo,
  }),
  doc({
    name: 'Switch',
    group: 'ui',
    what: {
      fr: 'Un interrupteur pour un réglage qui s’applique tout de suite.',
      en: 'A switch for a setting that applies at once.',
    },
    props: [
      ['checked', 'boolean'],
      ['onChange', '(checked: boolean) => void'],
      ['label', 'string'],
    ],
    states: ['disabled'],
    app: '/app/profile',
    where: {
      fr: 'Les automatisations : goutte à goutte et alerte de gel.',
      en: 'The automations: drip irrigation and frost alert.',
    },
    Demo: SwitchDemo,
  }),
  doc({
    name: 'Slider',
    group: 'ui',
    what: {
      fr: 'Un curseur avec valeur formatée, au clavier comme au toucher.',
      en: 'A slider with a formatted value, for keyboard and touch.',
    },
    props: [
      ['label', 'string'],
      ['value', 'number'],
      ['min', 'number', '0'],
      ['max', 'number', '100'],
      ['step', 'number', '1'],
      ['format', '(value: number) => string'],
    ],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'La durée d’une irrigation, de 5 à 90 minutes.',
      en: 'How long an irrigation runs, from 5 to 90 minutes.',
    },
    Demo: SliderDemo,
  }),
  doc({
    name: 'ColorPicker',
    group: 'ui',
    what: {
      fr: 'Un sélecteur de couleur avec saturation, teinte, code hexadécimal et couleurs suggérées.',
      en: 'A colour picker with saturation, hue, a hex field and suggested colours.',
    },
    props: [
      ['value', 'string'],
      ['onChange', '(hex: string) => void'],
      ['label', 'string'],
      ['suggestions', 'string[]'],
      ['disabled', 'boolean', 'false'],
    ],
    states: ['error', 'disabled'],
    app: '/app/profile',
    where: {
      fr: 'Choisir la couleur d’une baie selon sa maturité, du vert au bleu profond.',
      en: 'Pick a berry colour by ripeness, from green to deep blue.',
    },
    Demo: ColorPickerDemo,
  }),
];
