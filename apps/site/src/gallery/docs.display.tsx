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
  StageList,
  stageStates,
  ZoneMeter,
} from '@blue-design/ui';
import { AlertTriangle, Bug, Check, CookingPot, Snowflake, Wheat, X } from 'lucide-react';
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
        <Badge tone="ok" icon={<Check className="size-3" />}>
          {x('Mûr', 'Ripe')}
        </Badge>
        <Badge tone="warn" icon={<AlertTriangle className="size-3" />}>
          {x('Gel possible', 'Frost risk')}
        </Badge>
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

function ZoneMeterDemo() {
  const x = useTx();
  return (
    <div className="grid gap-3">
      <ZoneMeter
        label={x('Sucre des baies', 'Berry sugar')}
        value={13.4}
        valueText="13,4 °Bx"
        min={0}
        max={20}
        good={[12, 16]}
        warn={[9, 18]}
        startedAt={8}
      />
      <ZoneMeter
        label={x('Chambre froide', 'Cold room')}
        value={6.2}
        valueText="6,2 °C"
        min={-5}
        max={15}
        good={[0, 4]}
        warn={[-2, 7]}
      />
      <ZoneMeter
        label={x('Humidité du sol', 'Soil moisture')}
        value={91}
        valueText="91 %"
        good={[40, 70]}
        warn={[25, 85]}
      />
      <ZoneMeter
        label={x('Caisses cueillies', 'Crates picked')}
        value={36}
        valueText="36"
        max={60}
      />
    </div>
  );
}

function StageListDemo() {
  const x = useTx();
  const names = [
    x('Cueillette des baies', 'Picking berries'),
    x('Tri et pesée', 'Sorting and weighing'),
    x('Mise en caisses', 'Packing crates'),
    x('Chambre froide', 'Cold room'),
  ];
  const label = x('Étapes de la récolte', 'Harvest steps');
  const row = (current: number, status: 'running' | 'error' | 'partial', details: string[] = []) =>
    stageStates(names.length, current, status).map((state, i) => ({
      id: String(i),
      label: names[i] ?? '',
      state,
      detail: details[i],
    }));
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <StageList
        label={label}
        live
        stages={row(2, 'running', [x('36 caisses', '36 crates'), x('412 kg', '412 kg')])}
      />
      <StageList
        label={label}
        stages={row(3, 'error', ['', '', '', x('4 °C trop chaud', '4 °C too warm')])}
      />
      <StageList
        label={label}
        stages={row(1, 'partial', ['', x('2 lots à revoir', '2 lots to recheck')])}
      />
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
    use: {
      fr: 'Pour un message qui reste en place dans la page. Pour un retour bref après une action, utilisez ToastHost.',
      en: 'For a message that stays in the page. For brief feedback after an action, use ToastHost.',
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
    use: {
      fr: 'Pour un statut ou une catégorie en un mot. Le sens ne repose jamais sur la couleur seule.',
      en: 'For a status or category in one word. Meaning never rests on colour alone.',
    },
    props: [
      ['tone', "'neutral' | 'accent' | 'ok' | 'warn' | 'bad'", "'neutral'"],
      ['variant', "'subtle' | 'solid' | 'outline'", "'subtle'"],
      ['icon', 'ReactNode'],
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
    use: {
      fr: 'Pour l’avancement d’une tâche mesurable. Si la durée est inconnue, utilisez la barre indéterminée.',
      en: 'For the progress of a measurable task. If the duration is unknown, use the indeterminate bar.',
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
    name: 'ZoneMeter',
    group: 'ui',
    what: {
      fr: 'Une mesure en direct sur une échelle, avec la plage idéale en vert, la plage à surveiller en ambre et le reste en rouge.',
      en: 'A live reading on a scale, with the good range in green, the warning range in amber and the rest in red.',
    },
    use: {
      fr: 'Pour un nombre qui n’est bon que dans une plage (température, sucre, latence). Pour une tâche qui va de 0 à terminé, utilisez Progress.',
      en: 'For a number that is good only inside a range (temperature, sugar, latency). For a task that goes from 0 to done, use Progress.',
    },
    props: [
      ['label', 'string'],
      ['value', 'number'],
      ['valueText', 'string'],
      ['min', 'number', '0'],
      ['max', 'number', '100'],
      ['good', '[number, number]'],
      ['warn', '[number, number]'],
      ['startedAt', 'number'],
    ],
    variants: ['good', 'warn', 'bad', 'neutral'],
    app: '/app/harvest',
    where: {
      fr: 'Le sucre des baies, la chambre froide et l’humidité du sol.',
      en: 'Berry sugar, the cold room and soil moisture.',
    },
    Demo: ZoneMeterDemo,
  }),
  doc({
    name: 'StageList',
    group: 'ui',
    what: {
      fr: 'La liste en lecture seule des étapes d’une longue tâche, chacune avec son état en icône et en texte.',
      en: 'The read-only list of a long job’s stages, each with its state as an icon and as text.',
    },
    use: {
      fr: 'Pour montrer quelle étape tourne ou a échoué, à côté d’un Progress. Rien à cliquer : pour guider une saisie, utilisez Wizard.',
      en: 'To show which stage is running or failed, next to a Progress. Nothing to click: to guide an input, use Wizard.',
    },
    props: [
      ['stages', 'Stage[]'],
      ['label', 'string'],
      ['live', 'boolean', 'false'],
    ],
    variants: ['running', 'error', 'partial'],
    states: ['loading', 'error'],
    app: '/app/harvest',
    where: {
      fr: 'Les étapes d’une journée de récolte, de la cueillette à la chambre froide.',
      en: 'The steps of a harvest day, from picking to the cold room.',
    },
    Demo: StageListDemo,
  }),
  doc({
    name: 'Skeleton',
    group: 'ui',
    what: {
      fr: 'La forme grise d’un contenu qui charge. Annoncé une seule fois aux lecteurs d’écran.',
      en: 'The grey shape of content that is loading. Announced once to screen readers.',
    },
    use: {
      fr: 'Pour réserver la place d’un contenu qui charge, sans faire sauter la page. Pour une attente courte et sans forme, utilisez Spinner.',
      en: 'To reserve the space of content that is loading, without the page jumping. For a short wait with no shape, use Spinner.',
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
    use: {
      fr: 'Pour une attente courte dont on ne connaît pas la durée. Au-delà de quelques secondes, préférez Progress.',
      en: 'For a short wait of unknown length. Beyond a few seconds, prefer Progress.',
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
    use: {
      fr: 'Pour dire qu’un traitement travaille, dans une phrase. Pas pour remplacer une barre de progression.',
      en: 'To say a process is working, inside a sentence. Not a replacement for a progress bar.',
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
    use: {
      fr: 'Pour toute liste ou vue qui peut être vide. Dites pourquoi c’est vide et proposez la prochaine action.',
      en: 'For any list or view that can be empty. Say why it is empty and offer the next action.',
    },
    props: [
      ['title', 'string'],
      ['icon', 'ReactNode | null'],
      ['action', 'EmptyStateAction'],
    ],
    states: ['empty'],
    app: '/app/kitchen',
    where: {
      fr: 'Le four est vide : l’action propose de cuire une tarte.',
      en: 'The oven is empty: the action offers to bake a pie.',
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
    use: {
      fr: 'Pour une tâche courte qui demande l’attention complète. Pour une longue tâche, ouvrez une page.',
      en: 'For a short task that needs full attention. For a long task, open a page.',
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
    use: {
      fr: 'Pour poser une seule question avant un geste. Pour plusieurs champs, utilisez Dialog avec un formulaire.',
      en: 'To ask a single question before an action. For several fields, use Dialog with a form.',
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
      fr: 'Arrêter les gicleurs pendant un gel : une question avant le geste.',
      en: 'Stopping the sprinklers during a frost: a question before the action.',
    },
    Demo: PromptDemo,
  }),
];
