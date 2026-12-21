/**
 * docs.navigation.tsx: documentation and live farm demos of the navigation, layout and media components of @blue-design/ui.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: tabs, pagers and wizards are about moving through a story, so each demo needs a small farm story.
 * What it does: Tabs, Breadcrumbs, Pager, Wizard, SplitPane, SidePanel, ThemeToggle, LanguageSwitcher, Lightbox,
 * ChessBoard, Webcam, QuadEditor and Particles, each running with farm content.
 */
import {
  Breadcrumbs,
  Button,
  ChessBoard,
  createWizard,
  defaultQuad,
  Input,
  LanguageSwitcher,
  Lightbox,
  LineTabs,
  Pager,
  Particles,
  type ParticlesHandle,
  type Quad,
  QuadEditor,
  SegmentedControl,
  SplitPane,
  ThemeToggle,
  validateQuad,
  Webcam,
  Wizard,
  type WizardState,
} from '@blue-design/ui';
import { CalendarDays, Camera, CloudRain, Leaf, PartyPopper, Sprout, Wheat } from 'lucide-react';
import { useRef, useState } from 'react';
import { FIELDS, PIES, VARIETIES } from '../farm/domain';
import { useLang } from '../useLang';
import { BERRY_SVG as BERRIES } from './berry';
import { doc } from './types';
import { useTx } from './useTx';

function TabsDemo() {
  const x = useTx();
  const [tab, setTab] = useState('flowering');
  const text: Record<string, string> = {
    flowering: x(
      'Floraison : les abeilles travaillent, surveillez le gel.',
      'Flowering: the bees are working, watch for frost.',
    ),
    fruiting: x(
      'Fructification : les baies grossissent, irriguez matin et soir.',
      'Fruiting: the berries are swelling, irrigate morning and evening.',
    ),
    harvest: x(
      'Récolte : une rangée à la fois, du plus mûr au moins mûr.',
      'Harvest: one row at a time, ripest first.',
    ),
  };
  return (
    <div className="grid gap-3">
      <LineTabs
        label={x('Saisons du bleuet', 'Blueberry seasons')}
        value={tab}
        onChange={setTab}
        tabs={[
          {
            id: 'flowering',
            label: x('Floraison', 'Flowering'),
            icon: <Sprout className="size-4" />,
          },
          {
            id: 'fruiting',
            label: x('Fructification', 'Fruiting'),
            icon: <Leaf className="size-4" />,
          },
          { id: 'harvest', label: x('Récolte', 'Harvest'), icon: <Wheat className="size-4" /> },
        ]}
      />
      <p className="m-0 text-sm text-mute">{text[tab]}</p>
    </div>
  );
}

function SegmentedDemo() {
  const x = useTx();
  const [period, setPeriod] = useState<'week' | 'month' | 'season' | 'all'>('month');
  const picked: Record<typeof period, string> = {
    week: x('12 caisses cette semaine.', '12 crates this week.'),
    month: x('48 caisses ce mois-ci.', '48 crates this month.'),
    season: x('310 caisses cette saison.', '310 crates this season.'),
    all: x('1 240 caisses depuis la plantation.', '1,240 crates since planting.'),
  };
  return (
    <div className="grid justify-items-start gap-3">
      <SegmentedControl
        label={x('Période de récolte', 'Harvest period')}
        value={period}
        onChange={setPeriod}
        options={[
          {
            value: 'week',
            label: x('Semaine', 'Week'),
            icon: <CalendarDays className="size-4" aria-hidden />,
          },
          { value: 'month', label: x('Mois', 'Month') },
          { value: 'season', label: x('Saison', 'Season') },
          { value: 'all', label: x('Tout', 'All') },
        ]}
      />
      <p className="m-0 text-sm text-mute">{picked[period]}</p>
    </div>
  );
}

function BreadcrumbsDemo() {
  const x = useTx();
  return (
    <Breadcrumbs
      items={[
        { id: 'farm', label: 'Ferme Bleuet', href: '/design/' },
        { id: 'fields', label: x('Champs', 'Fields'), href: '/design/demo/data' },
        { id: 'f1', label: FIELDS[0]?.name ?? '', href: '/design/demo/data' },
        { id: 'row', label: x('Rangée 7', 'Row 7') },
      ]}
    />
  );
}

function PagerDemo() {
  const lang = useLang();
  const [page, setPage] = useState(0);
  return (
    <Pager
      pages={PIES.length}
      page={page}
      onPageChange={setPage}
      renderPage={(i) => {
        const pie = PIES[i];
        return pie ? (
          <div className="grid gap-1 p-4">
            <h4 className="m-0 text-base font-semibold">{pie.name[lang]}</h4>
            <p className="m-0 text-sm text-mute">
              {pie.berriesG} g, {pie.minutes} min, {pie.tempC} °C
            </p>
          </div>
        ) : null;
      }}
    />
  );
}

function QuadEditorDemo() {
  const x = useTx();
  const [quad, setQuad] = useState<Quad>(() => defaultQuad(640, 400, 0.2));
  return (
    <div className="grid max-w-xl gap-2">
      <QuadEditor
        width={640}
        height={400}
        value={quad}
        onChange={setQuad}
        grid={6}
        label={x('Contour du champ sur la photo aérienne', 'Field outline on the aerial photo')}
      >
        <svg
          viewBox="0 0 640 400"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="text-mute"
        >
          <rect width="640" height="400" fill="currentColor" opacity="0.12" />
          {Array.from({ length: 16 }, (_, i) => (
            <line
              // Fixed decoration: the order never changes.
              // biome-ignore lint/suspicious/noArrayIndexKey: static rows
              key={i}
              x1={0}
              x2={640}
              y1={20 + i * 24}
              y2={20 + i * 24}
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="6"
            />
          ))}
        </svg>
      </QuadEditor>
      <p className="m-0 text-xs text-mute">
        {validateQuad(quad)
          ? x('Les coins doivent former une forme simple.', 'The corners must form a simple shape.')
          : x('Glissez un coin, ou utilisez les flèches.', 'Drag a corner, or use the arrow keys.')}
      </p>
    </div>
  );
}

function WizardDemo() {
  const x = useTx();
  const steps = [
    { id: 'name', title: x('Nom du champ', 'Field name'), required: true },
    { id: 'variety', title: x('Variété', 'Variety') },
    { id: 'review', title: x('Résumé', 'Review') },
  ];
  const [state, setState] = useState<WizardState>(() => createWizard(steps));
  const [done, setDone] = useState<Readonly<Record<string, unknown>> | null>(null);
  if (done) {
    return (
      <div className="grid gap-3 text-sm">
        <p className="m-0">
          {x('Champ planté : ', 'Field planted: ')}
          <strong>{String(done.name ?? '')}</strong>
        </p>
        <div>
          <Button
            icon={<Sprout className="size-4" />}
            onClick={() => {
              setDone(null);
              setState(createWizard(steps));
            }}
          >
            {x('Planter un autre champ', 'Plant another field')}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <Wizard
      steps={steps}
      state={state}
      onChange={setState}
      onFinish={setDone}
      renderStep={(index, api) =>
        index === 0 ? (
          <Input
            label={x('Nom du champ', 'Field name')}
            value={(api.answer as string) ?? ''}
            onChange={(e) => api.setAnswer(e.target.value)}
          />
        ) : index === 1 ? (
          <div className="flex flex-wrap gap-2">
            {VARIETIES.slice(0, 4).map((v) => (
              <Button
                key={v.id}
                icon={<Sprout className="size-4" />}
                pearl={api.answer === v.id}
                onClick={() => api.setAnswer(v.id)}
              >
                {v.name}
              </Button>
            ))}
          </div>
        ) : (
          <p className="m-0 text-sm">
            {x('Tout est prêt à planter.', 'Everything is ready to plant.')}
          </p>
        )
      }
    />
  );
}

function SplitPaneDemo() {
  const x = useTx();
  return (
    <div className="h-48 overflow-hidden rounded-blue-design border border-line">
      <SplitPane
        id="gallery-split"
        defaultSize={40}
        start={
          <div className="h-full p-3 text-sm">
            <strong>{x('Champs', 'Fields')}</strong>
            <ul className="m-0 mt-1 list-none p-0 text-mute">
              {FIELDS.slice(0, 4).map((f) => (
                <li key={f.id}>{f.name}</li>
              ))}
            </ul>
          </div>
        }
        end={
          <div className="h-full p-3 text-sm text-mute">
            {x(
              'Glissez le séparateur : la taille est mémorisée.',
              'Drag the divider: the size is remembered.',
            )}
          </div>
        }
      />
    </div>
  );
}

function SidePanelDemo() {
  const x = useTx();
  return (
    <p className="m-0 text-sm">
      {x(
        'Le menu à gauche de cette page est un SidePanel : arbre, recherche, pliable, redimensionnable. Essayez de le réduire.',
        'The menu on the left of this page is a SidePanel: tree, search, collapsible, resizable. Try collapsing it.',
      )}
    </p>
  );
}

function ThemeDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <ThemeToggle />
      <span className="text-mute">
        {x(
          'Clair pour le champ, sombre pour le soir.',
          'Light for the field, dark for the evening.',
        )}
      </span>
    </div>
  );
}

function LanguageDemo() {
  const x = useTx();
  return (
    <div className="grid gap-3">
      <LanguageSwitcher variant="toggle" />
      <LanguageSwitcher variant="segmented" />
      <p className="m-0 text-sm text-mute">
        {x(
          'Le bleuet se dit pareil dans les deux langues, ou presque.',
          'Blueberry reads the same in both languages, almost.',
        )}
      </p>
    </div>
  );
}

function LightboxDemo() {
  const x = useTx();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="overflow-hidden rounded-blue-design border border-line bg-panel p-0"
        aria-label={x('Agrandir la photo des baies', 'Enlarge the berry photo')}
      >
        <img src={BERRIES} alt="" width={160} height={100} />
      </button>
      <span className="text-sm text-mute">
        {x('Cliquez pour agrandir, zoomez à la molette.', 'Click to enlarge, zoom with the wheel.')}
      </span>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={BERRIES}
        alt={x('Trois bleuets mûrs', 'Three ripe blueberries')}
        title={x('Lot 12, avant l’expédition', 'Batch 12, before shipping')}
      />
    </div>
  );
}

function ChessDemo() {
  const x = useTx();
  return (
    <div className="grid max-w-xs gap-2">
      <ChessBoard fen="startpos" label={x('Partie de la pause-café', 'Coffee-break game')} />
      <p className="m-0 text-xs text-mute">
        {x('Gilles contre Marie-Ève, pause de 10 h.', 'Gilles against Marie-Ève, 10 am break.')}
      </p>
    </div>
  );
}

function WebcamDemo() {
  const x = useTx();
  const [on, setOn] = useState(false);
  return on ? (
    <div className="max-w-sm">
      <Webcam />
    </div>
  ) : (
    <div className="grid justify-items-start gap-2">
      <Button icon={<Camera className="size-4" />} onClick={() => setOn(true)}>
        {x('Scanner une feuille', 'Scan a leaf')}
      </Button>
      <p className="m-0 text-xs text-mute">
        {x('La caméra ne s’allume qu’après votre clic.', 'The camera only starts after you click.')}
      </p>
    </div>
  );
}

function ParticlesDemo() {
  const x = useTx();
  const ref = useRef<ParticlesHandle>(null);
  const [rain, setRain] = useState(false);
  return (
    <div className="relative grid min-h-36 content-center justify-items-start gap-3 overflow-hidden rounded-blue-design border border-line bg-panel p-4">
      <Particles ref={ref} preset="rain" active={rain} />
      <div className="relative z-10 flex flex-wrap gap-2">
        <Button icon={<CloudRain className="size-4" />} pearl={rain} onClick={() => setRain(!rain)}>
          {x('Faire pleuvoir', 'Make it rain')}
        </Button>
        <Button
          icon={<PartyPopper className="size-4" />}
          onClick={(e) => ref.current?.burst(e.clientX, e.clientY, 'confetti')}
        >
          {x('Fin de la récolte', 'Harvest is over')}
        </Button>
      </div>
    </div>
  );
}

export const NAVIGATION_DOCS = [
  doc({
    name: 'Tabs',
    aliases: ['LineTabs', 'TabBar'],
    group: 'ui',
    what: {
      fr: 'Des onglets soulignés, avec flèches au clavier, icône et compte facultatifs.',
      en: 'Underlined tabs with arrow-key support and optional icon and count.',
    },
    use: {
      fr: 'Pour passer entre des vues sœurs d’une même page, sans la quitter. Pour des étapes ordonnées, utilisez Wizard.',
      en: 'To switch between sibling views of one page without leaving it. For ordered steps, use Wizard.',
    },
    props: [
      ['tabs', 'LineTabItem[]'],
      ['value', 'string'],
      ['onChange', '(id: string) => void'],
      ['label', 'string'],
    ],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'Les saisons du bleuet : floraison, fructification, récolte.',
      en: 'The blueberry seasons: flowering, fruiting, harvest.',
    },
    Demo: TabsDemo,
  }),
  doc({
    name: 'SegmentedControl',
    aliases: ['Segmented', 'ToggleGroup', 'PeriodPicker'],
    group: 'ui',
    what: {
      fr: 'Un choix parmi quelques options côte à côte; l’option choisie est une pastille d’accent.',
      en: 'One choice among a few options side by side; the chosen one is an accent pill.',
    },
    use: {
      fr: 'Pour une période de graphique, une unité ou un tri qui change la vue tout de suite. Pour des vues avec leur propre panneau, utilisez Tabs.',
      en: 'For a chart period, a unit or a sort order that changes the view at once. For views with their own panel, use Tabs.',
    },
    props: [
      ['options', 'SegmentedOption<V>[]'],
      ['value', 'V'],
      ['onChange', '(value: V) => void'],
      ['label', 'string'],
      ['size', "'sm' | 'md'", "'md'"],
      ['disabled', 'boolean', 'false'],
    ],
    states: ['disabled'],
    app: '/onboarding',
    where: {
      fr: 'Le choix de langue de l’accueil, et la période de récolte : semaine, mois, saison, tout.',
      en: 'The language choice on the welcome screen, and the harvest period: week, month, season, all.',
    },
    Demo: SegmentedDemo,
  }),
  doc({
    name: 'Breadcrumbs',
    group: 'ui',
    what: {
      fr: 'Le fil d’Ariane de chaque page : où vous êtes et comment remonter.',
      en: 'The breadcrumb trail of every page: where you are and how to go back up.',
    },
    use: {
      fr: 'Pour situer la page dans une hiérarchie de plus de deux niveaux. Pas sur une page de premier niveau.',
      en: 'To place a page in a hierarchy of more than two levels. Not on a top level page.',
    },
    props: [
      ['items', 'Crumb[]'],
      ['size', "'default' | 'title'", "'default'"],
      ['renderLink', '(crumb, link) => ReactNode'],
      ['label', 'string'],
    ],
    app: '/app/operations',
    where: { fr: 'Ferme, champs, champ, rangée.', en: 'Farm, fields, field, row.' },
    Demo: BreadcrumbsDemo,
  }),
  doc({
    name: 'Pager',
    group: 'ui',
    what: {
      fr: 'Des pages à tourner : boutons, flèches du clavier et position annoncée.',
      en: 'Pages to turn: buttons, arrow keys and an announced position.',
    },
    use: {
      fr: 'Pour parcourir un contenu en pages séquentielles. Pour une longue liste qui se charge à mesure, préférez le défilement.',
      en: 'To browse content in sequential pages. For a long list that loads as you go, prefer scrolling.',
    },
    props: [
      ['pages', 'number'],
      ['page', 'number'],
      ['onPageChange', '(page: number) => void'],
      ['renderPage', '(index: number) => ReactNode'],
      ['trailing', 'ReactNode'],
    ],
    app: '/app/recipes',
    where: {
      fr: 'Le livre de recettes : une tarte par page.',
      en: 'The recipe book: one pie per page.',
    },
    Demo: PagerDemo,
  }),
  doc({
    name: 'Wizard',
    group: 'ui',
    what: {
      fr: 'Un assistant par étapes, avec validation, étapes facultatives et confirmation avant d’abandonner.',
      en: 'A step-by-step flow with validation, optional steps and a confirmation before quitting.',
    },
    use: {
      fr: 'Pour une tâche en étapes ordonnées, avec validation à chaque étape. Pour quelques champs, un seul formulaire suffit.',
      en: 'For a task in ordered steps, with validation at each step. For a few fields, one form is enough.',
    },
    props: [
      ['steps', 'WizardStepDef[]'],
      ['state', 'WizardState'],
      ['onChange', '(state: WizardState) => void'],
      ['renderStep', '(index, api) => ReactNode'],
      ['onFinish', '(answers) => void'],
      ['onCancel', '() => void'],
    ],
    states: ['error'],
    app: '/app/new-field',
    where: {
      fr: 'Planter un nouveau champ : nom, variété, résumé.',
      en: 'Planting a new field: name, variety, review.',
    },
    Demo: WizardDemo,
  }),
  doc({
    name: 'SplitPane',
    group: 'ui',
    what: {
      fr: 'Deux sections redimensionnables : séparateur à glisser, flèches, double-clic pour réinitialiser.',
      en: 'Two resizable sections: drag the divider, use the arrows, double-click to reset.',
    },
    use: {
      fr: 'Pour deux sections côte à côte dont la taille dépend de la personne (liste et détail, inspecteur). Chaque section d’une page redimensionnable l’utilise.',
      en: 'For two sections side by side whose size depends on the person (list and detail, inspector). Every resizable section of a page uses it.',
    },
    props: [
      ['start', 'ReactNode'],
      ['end', 'ReactNode'],
      ['id', 'string'],
      ['defaultSize', 'number', '50'],
      ['min', 'number'],
      ['max', 'number'],
      ['direction', "'horizontal' | 'vertical'", "'horizontal'"],
    ],
    app: '/app/operations',
    where: {
      fr: 'La liste des champs à côté de leur détail.',
      en: 'The field list next to its detail.',
    },
    Demo: SplitPaneDemo,
  }),
  doc({
    name: 'SidePanel',
    group: 'ui',
    what: {
      fr: 'Le menu latéral : arbre de pages, recherche, pliable, mémorisé, tiroir sur téléphone.',
      en: 'The side menu: page tree, search, collapsible, remembered, a drawer on phones.',
    },
    use: {
      fr: 'Pour la navigation principale d’une application. Sur téléphone, il devient un tiroir.',
      en: 'For the main navigation of an app. On a phone it becomes a drawer.',
    },
    props: [
      ['nodes', 'SidePanelNode[]'],
      ['labels', 'SidePanelLabels'],
    ],
    app: '/',
    where: { fr: 'Le menu de cette page.', en: 'The menu of this page.' },
    Demo: SidePanelDemo,
  }),
  doc({
    name: 'ThemeToggle',
    group: 'ui',
    what: {
      fr: 'Le bouton clair, sombre ou système.',
      en: 'The light, dark or system button.',
    },
    use: {
      fr: 'Pour laisser choisir clair, sombre ou système. À placer dans l’en-tête et dans les réglages.',
      en: 'To let people pick light, dark or system. Place it in the header and in settings.',
    },
    props: [['labels', 'ThemeToggleLabels']],
    app: '/app/profile',
    where: {
      fr: 'Clair, sombre ou système.',
      en: 'Light, dark or system.',
    },
    Demo: ThemeDemo,
  }),
  doc({
    name: 'LanguageSwitcher',
    group: 'ui',
    what: {
      fr: 'Le changement de langue : bascule, liste ou segments.',
      en: 'The language switch: toggle, dropdown or segments.',
    },
    use: {
      fr: 'Pour changer la langue de l’interface. Le choix est mémorisé et chaque langue s’écrit dans sa propre langue.',
      en: 'To change the interface language. The choice is remembered and each language is written in itself.',
    },
    props: [
      ['variant', "'toggle' | 'dropdown' | 'segmented'", "'toggle'"],
      ['className', 'string'],
    ],
    variants: ['toggle', 'dropdown', 'segmented'],
    app: '/app/profile',
    where: { fr: 'Français d’abord, English ensuite.', en: 'French first, English second.' },
    Demo: LanguageDemo,
  }),
  doc({
    name: 'Lightbox',
    group: 'ui',
    what: {
      fr: 'Agrandit une image dans une fenêtre, avec zoom, déplacement et clavier.',
      en: 'Enlarges an image in a popup, with zoom, pan and keyboard control.',
    },
    use: {
      fr: 'Pour agrandir une image sans quitter la page. Pour l’examiner en détail, utilisez ImageViewer.',
      en: 'To enlarge an image without leaving the page. To inspect it in detail, use ImageViewer.',
    },
    props: [
      ['open', 'boolean'],
      ['onClose', '() => void'],
      ['src', 'string'],
      ['alt', 'string'],
      ['title', 'string'],
    ],
    states: ['error'],
    app: '/app/photos',
    where: {
      fr: 'La photo du lot 12 avant l’expédition.',
      en: 'The photo of batch 12 before shipping.',
    },
    Demo: LightboxDemo,
  }),
  doc({
    name: 'ChessBoard',
    group: 'ui',
    what: {
      fr: 'Un échiquier accessible à partir d’une notation FEN, avec dernier coup et inversion.',
      en: 'An accessible chessboard from a FEN string, with last move and flip.',
    },
    use: {
      fr: 'Pour afficher ou jouer une partie à partir d’une notation FEN. Montre un composant de jeu entièrement accessible.',
      en: 'To show or play a game from a FEN notation. A fully accessible game component.',
    },
    props: [
      ['fen', 'string'],
      ['lastMove', 'ChessMove | null'],
      ['flipped', 'boolean', 'false'],
      ['label', 'string'],
    ],
    app: '/app/chess',
    where: {
      fr: 'Une partie en cours, à partir d’une notation FEN.',
      en: 'A game in progress, from a FEN notation.',
    },
    Demo: ChessDemo,
  }),
  doc({
    name: 'Webcam',
    group: 'ui',
    what: {
      fr: 'Un aperçu de caméra avec choix de l’appareil, miroir et photo. S’allume seulement sur demande.',
      en: 'A camera preview with device choice, mirror and snapshot. It only starts on request.',
    },
    use: {
      fr: 'Pour capturer une photo ou une image en direct. La caméra ne s’allume que sur demande explicite.',
      en: 'To capture a photo or a live image. The camera only turns on on explicit request.',
    },
    props: [
      ['onStream', '(stream: MediaStream | null) => void'],
      ['onSnapshot', '(blob: Blob) => void'],
      ['savedDeviceId', 'string'],
    ],
    states: ['empty', 'error'],
    app: '/app/leaf-scanner',
    where: {
      fr: 'Le scanneur de feuilles pour repérer les maladies.',
      en: 'The leaf scanner that spots diseases.',
    },
    Demo: WebcamDemo,
  }),
  doc({
    name: 'QuadEditor',
    group: 'ui',
    wide: true,
    what: {
      fr: 'Quatre coins à glisser sur une image pour marquer une zone vue en perspective, avec une grille facultative.',
      en: 'Four corners to drag over a picture to mark an area seen in perspective, with an optional grid.',
    },
    use: {
      fr: 'Pour étalonner une zone sur une photo ou une caméra : un champ, un document, un écran. Pour un simple rectangle, un recadrage suffit.',
      en: 'To calibrate an area on a photo or a camera: a field, a document, a screen. For a plain rectangle, a crop is enough.',
    },
    props: [
      ['width', 'number'],
      ['height', 'number'],
      ['value', 'Quad'],
      ['onChange', '(value: Quad) => void'],
      ['grid', 'number', '0'],
      ['cornerLabels', '[string, string, string, string]'],
      ['label', 'string'],
      ['step', 'number', '1'],
      ['disabled', 'boolean', 'false'],
    ],
    states: ['disabled', 'error'],
    app: '/app/operations',
    where: {
      fr: 'Ferme, champs : le contour d’un champ sur une photo aérienne.',
      en: 'Farm, fields: the outline of a field on an aerial photo.',
    },
    Demo: QuadEditorDemo,
  }),
  doc({
    name: 'Particles',
    aliases: ['ParticlesCanvas'],
    group: 'ui',
    what: {
      fr: 'Une toile transparente d’effets : pluie, confettis, abeilles. Respecte le mouvement réduit.',
      en: 'A transparent canvas of effects: rain, confetti, bees. Respects reduced motion.',
    },
    use: {
      fr: 'Pour un effet décoratif bref (pluie, confettis). Désactivé quand le mouvement réduit est demandé.',
      en: 'For a brief decorative effect (rain, confetti). Off when reduced motion is requested.',
    },
    props: [
      ['preset', 'ParticlePreset', "'sparkle'"],
      ['active', 'boolean', 'false'],
      ['fullscreen', 'boolean', 'false'],
      ['intensity', 'number', '1'],
      ['follow', 'boolean', 'false'],
    ],
    app: '/particles',
    where: {
      fr: 'La pluie sur les champs, les confettis à la fin de la récolte.',
      en: 'Rain on the fields, confetti when the harvest ends.',
    },
    Demo: ParticlesDemo,
  }),
];
