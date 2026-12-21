/**
 * docs.diff.tsx: documentation and live farm demo of TextDiff, the word-by-word text comparison of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: apps that fix or rewrite text (a title, a note, a description) need to show what changed before the
 * person accepts it; each one drew its own highlight.
 * What it does: one entry, TextDiff, with a farm note corrected by an assistant and a switch between the two views.
 */
import { SegmentedControl, TextDiff } from '@blue-design/ui';
import { useState } from 'react';
import { doc } from './types';
import { useTx } from './useTx';

function TextDiffDemo() {
  const x = useTx();
  const [mode, setMode] = useState<'split' | 'inline'>('split');
  const before = x(
    'Récolte du champ 3 : 420 kg de bleuets, gel prévue lundi.\nArrosage arrêté a 22 h.',
    'Harvest of field 3: 420 kg of blueberries, frost expected monday.\nSprinklers stoped at 10 pm.',
  );
  const after = x(
    'Récolte du champ 3 : 420 kg de bleuets, gel prévu lundi.\nArrosage arrêté à 22 h.',
    'Harvest of field 3: 420 kg of blueberries, frost expected on Monday.\nSprinklers stopped at 10 pm.',
  );
  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl
        label={x('Affichage', 'View')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'split', label: x('Côte à côte', 'Side by side') },
          { value: 'inline', label: x('Dans le texte', 'In the text') },
        ]}
      />
      <TextDiff
        before={before}
        after={after}
        mode={mode}
        labels={{
          before: x('Note du soir', 'Evening note'),
          after: x('Note corrigée', 'Corrected note'),
          removed: x('Retiré', 'Removed'),
          added: x('Ajouté', 'Added'),
          summary: (r, a) => x(`${r} retirés, ${a} ajoutés`, `${r} removed, ${a} added`),
          unchanged: x('Aucun changement', 'No change'),
        }}
      />
    </div>
  );
}

export const DIFF_DOCS = [
  doc({
    name: 'TextDiff',
    group: 'ui',
    wide: true,
    what: {
      fr: 'Montre ce qui change entre deux textes, mot par mot : les mots retirés sont barrés, les mots ajoutés soulignés.',
      en: 'Shows what changes between two texts, word by word: removed words are struck through, added words underlined.',
    },
    use: {
      fr: 'Avant d’accepter une correction ou une réécriture. Pour comparer des données ou du code, utilisez plutôt un outil de différences ligne par ligne.',
      en: 'Before someone accepts a correction or a rewrite. To compare data or code, use a line-by-line diff tool instead.',
    },
    props: [
      ['before', 'string'],
      ['after', 'string'],
      ['labels', 'TextDiffLabels'],
      ['mode', "'split' | 'inline'", "'split'"],
      ['exact', 'boolean', 'false'],
    ],
    variants: ['split', 'inline'],
    app: '/app/operations',
    where: {
      fr: 'Une note du soir corrigée avant d’être classée.',
      en: 'An evening note corrected before it is filed.',
    },
    Demo: TextDiffDemo,
  }),
];
