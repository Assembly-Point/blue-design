/**
 * docs.fields.tsx: documentation and live farm demos of the two-value and file fields of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts, right after the controls.
 * Problem: docs.controls.tsx is already past 400 lines; new form fields get their own file.
 * What it does: one entry each for RangeSlider and FileInput, with a demo that speaks farm.
 */
import { FileInput, RangeSlider } from '@blue-design/ui';
import { CalendarRange } from 'lucide-react';
import { useState } from 'react';
import { doc } from './types';
import { useTx } from './useTx';

function RangeSliderDemo() {
  const x = useTx();
  const [weeks, setWeeks] = useState<[number, number]>([28, 34]);
  return (
    <div className="max-w-sm">
      <RangeSlider
        label={x('Semaines de récolte', 'Harvest weeks')}
        minLabel={x('Première semaine', 'First week')}
        maxLabel={x('Dernière semaine', 'Last week')}
        icon={<CalendarRange className="size-4" />}
        value={weeks}
        min={22}
        max={40}
        minGap={1}
        onChange={setWeeks}
        format={(v) => x(`sem. ${v}`, `wk ${v}`)}
      />
    </div>
  );
}

function FileInputDemo() {
  const x = useTx();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>();
  return (
    <div className="max-w-md">
      <FileInput
        label={x('Photos du champ', 'Field photos')}
        buttonLabel={x('Choisir des photos', 'Choose photos')}
        emptyLabel={x('Aucune photo', 'No photo')}
        removeLabel={(n) => x(`Retirer ${n}`, `Remove ${n}`)}
        accept="image/*"
        multiple
        maxFiles={4}
        maxSize={5_000_000}
        files={files}
        onChange={(next) => {
          setFiles(next);
          setError(undefined);
        }}
        onReject={(r) =>
          setError(
            x(
              `${r.length} fichier(s) refusé(s) : images de 5 Mo au plus, 4 au maximum.`,
              `${r.length} file(s) refused: images up to 5 MB, 4 at most.`,
            ),
          )
        }
        error={error}
      />
    </div>
  );
}

export const FIELD_DOCS = [
  doc({
    name: 'RangeSlider',
    group: 'ui',
    what: {
      fr: 'Un curseur à deux poignées qui choisit une plage : une valeur basse et une valeur haute.',
      en: 'A slider with two thumbs that picks a band: a low and a high value.',
    },
    use: {
      fr: 'Pour filtrer par plage (prix, dates, tailles). Pour une seule valeur, utilisez Slider.',
      en: 'To filter by a band (price, dates, sizes). For one value, use Slider.',
    },
    props: [
      ['label', 'string'],
      ['minLabel', 'string'],
      ['maxLabel', 'string'],
      ['value', '[number, number]'],
      ['onChange', '(value: [number, number]) => void'],
      ['min', 'number', '0'],
      ['max', 'number', '100'],
      ['step', 'number', '1'],
      ['minGap', 'number', '0'],
      ['format', '(value: number) => string'],
    ],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'Les semaines de récolte prévues, de la 22e à la 40e.',
      en: 'The planned harvest weeks, from week 22 to week 40.',
    },
    Demo: RangeSliderDemo,
  }),
  doc({
    name: 'FileInput',
    group: 'ui',
    what: {
      fr: 'Un champ de formulaire qui choisit un ou plusieurs fichiers et les liste, chacun avec un bouton pour le retirer.',
      en: 'A form field that picks one or more files and lists them, each with a remove button.',
    },
    use: {
      fr: 'Dans un formulaire. Pour une grande zone où déposer des fichiers, utilisez FileDropZone.',
      en: 'Inside a form. For a large area to drop files on, use FileDropZone.',
    },
    props: [
      ['label', 'string'],
      ['buttonLabel', 'string'],
      ['emptyLabel', 'string'],
      ['removeLabel', '(name: string) => string'],
      ['files', 'File[]'],
      ['onChange', '(files: File[]) => void'],
      ['onReject', '(rejected: PickRejection[]) => void'],
      ['accept', 'string | string[]'],
      ['multiple', 'boolean', 'false'],
      ['maxSize', 'number'],
      ['maxFiles', 'number'],
      ['error', 'string'],
    ],
    states: ['empty', 'error', 'disabled'],
    app: '/app/operations',
    where: {
      fr: 'Joindre des photos du champ à une note de cueillette.',
      en: 'Attach field photos to a picking note.',
    },
    Demo: FileInputDemo,
  }),
];
