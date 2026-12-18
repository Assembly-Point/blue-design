/**
 * docs.display.tsx: documentation and live farm demos of the status and overlay components of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: alerts, progress, skeletons and dialogs only make sense in a story, and the story here is the harvest.
 * What it does: Alert, Badge, Progress, Skeleton, Spinner, Shimmer, EmptyState, Dialog and Prompt, each with a
 * farm demo (frost warning, harvest progress, a pie card loading, "Harvest field 3 now?").
 */
import {
  Alert,
  Badge,
  Button,
  Dialog,
  EmptyState,
  Progress,
  Prompt,
  Shimmer,
  Skeleton,
  Spinner,
} from '@blue-design/ui';
import { Bug, Check, CookingPot, Snowflake, Wheat, X } from 'lucide-react';
import { useState } from 'react';
import { doc } from './types';
import { useTx } from './useTx';

function AlertDemo() {
  const x = useTx();
  return (
    <div className="grid gap-2.5">
      <Alert tone="info" title={x('Pollinisateurs', 'Pollinators')}>
        {x(
          'Les bourdons arrivent lundi. Libérez les allées.',
          'The bumblebees arrive Monday. Clear the aisles.',
        )}
      </Alert>
      <Alert tone="success" title={x('Récolte terminée', 'Harvest done')}>
        {x(
          'Champ du Ruisseau : 3 120 kg dans la chambre froide.',
          'Champ du Ruisseau: 3,120 kg in the cold room.',
        )}
      </Alert>
      <Alert tone="warning" title={x('Gel cette nuit', 'Frost tonight')}>
        {x(
          '-2 °C attendus à 4 h. Démarrez les gicleurs avant minuit.',
          '-2 °C expected at 4 am. Start the sprinklers before midnight.',
        )}
      </Alert>
      <Alert
        tone="danger"
        title={x('Drosophile à ailes tachetées', 'Spotted wing drosophila')}
        action={
          <Button icon={<Bug className="size-4" />}>
            {x('Ouvrir un billet', 'Open a ticket')}
          </Button>
        }
      >
        {x('Trouvée au Champ du Lac, rang 7.', 'Found in Champ du Lac, row 7.')}
      </Alert>
    </div>
  );
}

function BadgeDemo() {
  const x = useTx();
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Badge tone="neutral">{x('Vert', 'Green')}</Badge>
        <Badge tone="warn">{x('Presque mûr', 'Nearly ripe')}</Badge>
        <Badge tone="ok">{x('Mûr', 'Ripe')}</Badge>
        <Badge tone="bad">{x('Malade', 'Diseased')}</Badge>
        <Badge tone="accent">Duke</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="solid" tone="ok">
          {x('Prêt à cueillir', 'Ready to pick')}
        </Badge>
        <Badge variant="outline" tone="accent">
          Bluecrop
        </Badge>
        <Badge variant="subtle" tone="warn">
          {x('Gel possible', 'Frost risk')}
        </Badge>
      </div>
    </div>
  );
}

function ProgressDemo() {
  const x = useTx();
  return (
    <div className="grid gap-4">
      <Progress
        label={x('Récolte de la saison', 'Season harvest')}
        value={7400}
        max={12000}
        count
      />
      <Progress
        label={x('Tartes cuites ce matin', 'Pies baked this morning')}
        value={24}
        max={24}
        status="done"
        count
      />
      <Progress label={x('Chambre froide', 'Cold room')} value={38} max={100} status="error" />
      <Progress label={x('Tri des baies', 'Sorting berries')} />
    </div>
  );
}

function SkeletonDemo() {
  const x = useTx();
  return (
    <Skeleton.Group
      label={x('Chargement de la tarte', 'Loading the pie')}
      className="max-w-xs rounded-blue-design border border-line bg-panel p-3"
    >
      <Skeleton height="9rem" />
      <Skeleton width="70%" height="1.1rem" />
      <Skeleton width="45%" />
      <div className="flex gap-2">
        <Skeleton width="3rem" height="3rem" round />
        <div className="grid flex-1 content-center gap-1.5">
          <Skeleton width="60%" />
          <Skeleton width="35%" />
        </div>
      </div>
    </Skeleton.Group>
  );
}

function SpinnerDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      <span className="flex items-center gap-2">
        <Spinner
          kind="ring"
          tone="accent"
          size={28}
          label={x('Chargement de la météo', 'Loading the weather')}
        />
        {x('Météo', 'Weather')}
      </span>
      <span className="flex items-center gap-2">
        <Spinner
          kind="dna"
          tone="rainbow"
          size={36}
          label={x('Analyse du sol', 'Reading the soil')}
        />
        {x('Sol', 'Soil')}
      </span>
    </div>
  );
}

function ShimmerDemo() {
  const x = useTx();
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Shimmer active={on} className="text-base font-medium">
        {x('Cueillette en cours…', 'Picking in progress…')}
      </Shimmer>
      <Button variant="ghost" icon={<Check className="size-4" />} onClick={() => setOn(!on)}>
        {on ? x('Arrêter', 'Stop') : x('Reprendre', 'Resume')}
      </Button>
    </div>
  );
}

function EmptyStateDemo() {
  const x = useTx();
  const [baked, setBaked] = useState(false);
  return baked ? (
    <Alert tone="success">
      {x('Une tarte au four. Ça sent bon.', 'One pie in the oven. Smells great.')}
    </Alert>
  ) : (
    <EmptyState
      title={x('Aucune tarte au four', 'No pies in the oven')}
      icon={<CookingPot className="size-8" />}
      action={{
        label: x('Cuire une tarte', 'Bake a pie'),
        icon: <Wheat className="size-4" />,
        onClick: () => setBaked(true),
      }}
    />
  );
}

function DialogDemo() {
  const x = useTx();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon={<Wheat className="size-4" />} onClick={() => setOpen(true)}>
        {x('Cueillir le champ 3', 'Harvest field 3')}
      </Button>
      {done ? <Badge tone="ok">{x('Cueillette lancée', 'Harvest started')}</Badge> : null}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={x('Cueillir le champ 3 maintenant?', 'Harvest field 3 now?')}
        footer={
          <>
            <Button icon={<X className="size-4" />} onClick={() => setOpen(false)}>
              {x('Pas encore', 'Not yet')}
            </Button>
            <Button
              variant="primary"
              icon={<Wheat className="size-4" />}
              onClick={() => {
                setOpen(false);
                setDone(true);
              }}
            >
              {x('Cueillir', 'Harvest')}
            </Button>
          </>
        }
      >
        <p className="m-0">
          {x(
            '2 400 buissons, 38 brix en moyenne. L’équipe de Gilles est prête.',
            '2,400 bushes, 38 brix on average. Gilles’s crew is ready.',
          )}
        </p>
      </Dialog>
    </div>
  );
}

function PromptDemo() {
  const x = useTx();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon={<Snowflake className="size-4" />} onClick={() => setOpen(true)}>
        {x('Arrêter les gicleurs', 'Stop the sprinklers')}
      </Button>
      {answer ? <Badge tone="accent">{answer}</Badge> : null}
      <Prompt
        open={open}
        tone="warning"
        title={x('Arrêter les gicleurs?', 'Stop the sprinklers?')}
        message={x(
          'Il fait -1 °C. Les fleurs risquent de geler.',
          'It is -1 °C. The blossoms may freeze.',
        )}
        choices={[
          {
            id: 'keep',
            label: x('Les laisser', 'Keep them on'),
            icon: <X className="size-4" />,
            variant: 'secondary',
          },
          {
            id: 'stop',
            label: x('Arrêter', 'Stop'),
            icon: <Check className="size-4" />,
            variant: 'danger',
          },
        ]}
        dismissId="keep"
        onChoose={(id) => {
          setOpen(false);
          setAnswer(
            id === 'stop'
              ? x('Gicleurs arrêtés', 'Sprinklers stopped')
              : x('Gicleurs actifs', 'Sprinklers on'),
          );
        }}
      />
    </div>
  );
}

export const DISPLAY_DOCS = [
  doc({
    name: 'Alert',
    group: 'ui',
    what: {
      fr: 'Un message en ligne, avec un ton (info, succès, avertissement, danger) et une action facultative.',
      en: 'An inline message with a tone (info, success, warning, danger) and an optional action.',
    },
    props: [
      ['tone', "'info' | 'success' | 'warning' | 'danger'", "'info'"],
      ['title', 'string'],
      ['action', 'ReactNode'],
    ],
    variants: ['info', 'success', 'warning', 'danger'],
    app: '/app/operations',
    where: {
      fr: 'Les avis de la ferme : pollinisateurs, récolte, gel, ravageurs.',
      en: 'The farm notices: pollinators, harvest, frost, pests.',
    },
    Demo: AlertDemo,
  }),
  doc({
    name: 'Badge',
    group: 'ui',
    what: {
      fr: 'Une petite étiquette de statut, en trois styles et cinq tons.',
      en: 'A small status label in three styles and five tones.',
    },
    props: [
      ['tone', "'neutral' | 'accent' | 'ok' | 'warn' | 'bad'", "'neutral'"],
      ['variant', "'subtle' | 'solid' | 'outline'", "'subtle'"],
    ],
    variants: ['subtle', 'solid', 'outline'],
    app: '/app/operations',
    where: {
      fr: 'La maturité des baies et la variété de chaque champ.',
      en: 'Berry ripeness and the variety of each field.',
    },
    Demo: BadgeDemo,
  }),
  doc({
    name: 'Progress',
    group: 'ui',
    what: {
      fr: 'Une barre d’avancement, déterminée ou non, avec compte, temps restant et états de fin.',
      en: 'A progress bar, determinate or not, with a count, time left and end states.',
    },
    props: [
      ['value', 'number'],
      ['max', 'number', '100'],
      ['label', 'string'],
      ['count', 'boolean', 'false'],
      ['remainingMs', 'number | null'],
      ['status', "'running' | 'done' | 'error'", "'running'"],
    ],
    variants: ['running', 'done', 'error', 'indeterminate'],
    states: ['loading', 'error'],
    app: '/app/harvest',
    where: {
      fr: 'La récolte de la saison : 7 400 kg sur 12 000.',
      en: 'The season harvest: 7,400 kg out of 12,000.',
    },
    Demo: ProgressDemo,
  }),
  doc({
    name: 'Skeleton',
    group: 'ui',
    what: {
      fr: 'La forme grise d’un contenu qui charge. Annoncé une seule fois aux lecteurs d’écran.',
      en: 'The grey shape of content that is loading. Announced once to screen readers.',
    },
    props: [
      ['width', 'string', "'100%'"],
      ['height', 'string', "'1rem'"],
      ['round', 'boolean', 'false'],
      ['Skeleton.Group label', 'string'],
    ],
    states: ['loading'],
    app: '/app/harvest',
    where: {
      fr: 'Une carte de tarte pendant qu’elle charge.',
      en: 'A pie card while it loads.',
    },
    Demo: SkeletonDemo,
  }),
  doc({
    name: 'Spinner',
    group: 'ui',
    what: {
      fr: 'Une vingtaine d’animations d’attente, qui suivent le thème et réagissent au pointeur.',
      en: 'About twenty waiting animations that follow the theme and react to the pointer.',
    },
    props: [
      ['kind', 'SpinnerKind', "'ring'"],
      ['size', 'number | string', '24'],
      ['tone', "'rainbow' | 'accent' | 'mono'", "'accent'"],
      ['label', 'string'],
      ['react', "CursorMode | 'auto' | 'off'", "'auto'"],
    ],
    states: ['loading'],
    app: '/app/harvest',
    where: {
      fr: 'La météo et l’analyse du sol se chargent.',
      en: 'The weather and the soil reading are loading.',
    },
    Demo: SpinnerDemo,
  }),
  doc({
    name: 'Shimmer',
    group: 'ui',
    what: {
      fr: 'Un reflet qui passe sur un texte pendant qu’une tâche travaille.',
      en: 'A glint that sweeps over text while a task is working.',
    },
    props: [['active', 'boolean', 'true']],
    states: ['loading'],
    app: '/app/harvest',
    where: {
      fr: 'Le message « cueillette en cours » du tableau de bord.',
      en: 'The “picking in progress” line of the dashboard.',
    },
    Demo: ShimmerDemo,
  }),
  doc({
    name: 'EmptyState',
    group: 'ui',
    what: {
      fr: 'Ce qu’on montre quand il n’y a rien : une icône, une phrase et la prochaine action.',
      en: 'What to show when there is nothing: an icon, a sentence and the next action.',
    },
    props: [
      ['title', 'string'],
      ['icon', 'ReactNode | null'],
      ['action', 'EmptyStateAction'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Le four est vide : on propose de cuire une tarte.',
      en: 'The oven is empty: we offer to bake a pie.',
    },
    Demo: EmptyStateDemo,
  }),
  doc({
    name: 'Dialog',
    aliases: ['Popup', 'Modal'],
    group: 'ui',
    what: {
      fr: 'Une fenêtre par-dessus la page. L’action principale est à droite, la fermeture loin du bord.',
      en: 'A window over the page. The primary action is on the right, the close button away from the edge.',
    },
    props: [
      ['open', 'boolean'],
      ['onClose', '() => void'],
      ['title', 'string'],
      ['footer', 'ReactNode'],
      ['wide', 'boolean', 'false'],
      ['closeLabel', 'string'],
    ],
    states: ['loading', 'error'],
    app: '/app/operations',
    where: {
      fr: 'Confirmer la cueillette du champ 3.',
      en: 'Confirm the harvest of field 3.',
    },
    Demo: DialogDemo,
  }),
  doc({
    name: 'Prompt',
    group: 'ui',
    what: {
      fr: 'Une fenêtre qui pose une seule question et rend la réponse choisie.',
      en: 'A popup that asks one question and returns the chosen answer.',
    },
    props: [
      ['open', 'boolean'],
      ['title', 'string'],
      ['message', 'ReactNode'],
      ['tone', "'question' | 'info' | 'warning' | 'danger'", "'question'"],
      ['choices', 'PromptChoice[]'],
      ['onChoose', '(id: string) => void'],
      ['dismissId', 'string'],
    ],
    variants: ['question', 'info', 'warning', 'danger'],
    app: '/app/operations',
    where: {
      fr: 'Arrêter les gicleurs alors qu’il gèle : mieux vaut demander.',
      en: 'Stopping the sprinklers in a frost: better ask first.',
    },
    Demo: PromptDemo,
  }),
];
