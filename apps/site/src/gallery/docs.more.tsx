/**
 * docs.more.tsx: documentation of the remaining small components and of the app-level patterns built from them.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: pages wrap panels such as the dashboard, the backup panel or the audio mixer in the design lens, and
 * every one of those names must land on a section of the Components page.
 * What it does: live demos for Outline, ListeningOrb, VvdIcon, ImageViewer, Legend and HighlightText; for the
 * larger patterns, a section that says what the pattern is and points to the page where it runs for real.
 * Gotcha: a pattern entry has no props table on purpose: its props belong to the components it is made of.
 */

import { Legend } from '@blue-design/charts';
import { fuzzyMatch, HighlightText } from '@blue-design/commands';
import { ImageViewer } from '@blue-design/data';
import { Input, ListeningOrb, Outline, VVD_ICON_NAMES, VvdIcon } from '@blue-design/ui';
import { Blocks, Mic, Power } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FIELDS, VARIETIES } from '../farm/domain';
import { BERRY_SVG } from './berry';
import { doc } from './types';
import { useTx } from './useTx';

function OutlineDemo() {
  const x = useTx();
  const [on, setOn] = useState(true);
  return (
    <Outline active={on}>
      <div className="flex items-center gap-3 p-4 text-sm">
        <button
          type="button"
          className="rounded-blue-design-sm border border-line bg-bg px-3 py-1.5"
          aria-pressed={on}
          onClick={() => setOn(!on)}
        >
          <Power className="mr-1.5 inline size-3.5 align-text-bottom" aria-hidden />
          {on
            ? x('Le Sage vous écoute', 'The Sage is listening')
            : x('Réveiller le Sage', 'Wake the Sage')}
        </button>
      </div>
    </Outline>
  );
}

function OrbDemo() {
  const x = useTx();
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center gap-4 text-sm">
      <ListeningOrb active={on} size={56} label={x('Le Sage écoute', 'The Sage is listening')} />
      <button
        type="button"
        className="rounded-blue-design-sm border border-line bg-bg px-3 py-1.5"
        onClick={() => setOn(!on)}
      >
        <Mic className="mr-1.5 inline size-3.5 align-text-bottom" aria-hidden />
        {on ? x('Couper le micro', 'Mute the mic') : x('Parler', 'Speak')}
      </button>
    </div>
  );
}

function IconsDemo() {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
      {VVD_ICON_NAMES.slice(0, 10).map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 text-xs text-mute">
          <VvdIcon name={name} size={24} title={name} />
          {name}
        </li>
      ))}
    </ul>
  );
}

function ViewerDemo() {
  const x = useTx();
  const [index, setIndex] = useState(0);
  return (
    <ImageViewer
      label={x('Photos du lot 12', 'Batch 12 photos')}
      images={[
        { src: BERRY_SVG, alt: x('Lot 12, avant le tri', 'Batch 12, before sorting') },
        { src: BERRY_SVG, alt: x('Lot 12, après le tri', 'Batch 12, after sorting') },
      ]}
      index={index}
      onIndexChange={setIndex}
    />
  );
}

function LegendDemo() {
  const [active, setActive] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const colours = ['var(--ap-accent)', 'var(--ap-ok)', 'var(--ap-warn)', 'var(--ap-danger)'];
  return (
    <Legend
      items={VARIETIES.slice(0, 4).map((v, i) => ({
        id: v.id,
        name: v.name,
        color: colours[i] ?? colours[0] ?? '',
      }))}
      active={active}
      onActive={setActive}
      hidden={hidden}
      onToggle={(id) =>
        setHidden((h) => {
          const next = new Set(h);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        })
      }
    />
  );
}

function HighlightDemo() {
  const x = useTx();
  const [q, setQ] = useState('ruis');
  const rows = useMemo(
    () =>
      FIELDS.map((f) => ({ f, m: fuzzyMatch(q, f.name) })).filter(
        (r): r is { f: (typeof FIELDS)[number]; m: NonNullable<ReturnType<typeof fuzzyMatch>> } =>
          r.m !== null,
      ),
    [q],
  );
  return (
    <div className="grid max-w-sm gap-2 text-sm">
      <Input
        label={x('Chercher un champ', 'Search a field')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <ul className="m-0 list-none p-0">
        {rows.map(({ f, m }) => (
          <li key={f.id}>
            <HighlightText text={f.name} indices={m.indices} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The body of a pattern section: the pattern is made of the components above, so it points to the app. */
function Pointer() {
  const x = useTx();
  return (
    <p className="m-0 flex items-center gap-2 text-sm text-mute">
      <Blocks className="size-4 shrink-0" aria-hidden />
      {x(
        'Un motif assemblé avec les composants de cette page. Il travaille pour de vrai dans l’écran d’exemple lié.',
        'A pattern assembled from the components on this page. It does real work in the linked sample screen.',
      )}
    </p>
  );
}

const PATTERN_USE: Record<string, { fr: string; en: string }> = {
  AdaptivePerformancePanel: {
    fr: 'Pour laisser la personne voir et défaire le mode économie, qui s’active sur un appareil faible.',
    en: 'To let people see and undo economy mode, which turns on for a weak device.',
  },
  AudioMixer: {
    fr: 'Pour régler les niveaux de chaque bus sonore d’une application, avec égaliseur et réverbération.',
    en: 'To set the level of each sound bus of an app, with equaliser and reverb.',
  },
  BackupPanel: {
    fr: 'Pour sauvegarder et restaurer les données d’une application : local, nuage ou Drive, avec export et suppression.',
    en: 'To back up and restore an app’s data: local, cloud or Drive, with export and delete.',
  },
  Dashboard: {
    fr: 'Pour la page d’accueil d’une application : l’essentiel d’un coup d’œil, chaque tuile menant à sa vue détaillée.',
    en: 'For an app’s home page: the essentials at a glance, each tile leading to its detail view.',
  },
  DebugLog: {
    fr: 'Pour diagnostiquer une application : niveaux, filtre, et copie du journal pour l’IA ou le support.',
    en: 'To diagnose an app: levels, filter, and copying the log for AI or support.',
  },
  FileDropZone: {
    fr: 'Pour recevoir des fichiers par glisser, coller ou parcourir. Toujours avec l’option de parcourir au clavier.',
    en: 'To receive files by drag, paste or browse. Always with a keyboard-friendly browse option.',
  },
  Meta: {
    fr: 'À mettre sur toute page partageable. Chaque page a son titre, sa description et son image 1200 x 630.',
    en: 'Put it on every shareable page. Each page has its own title, description and 1200 x 630 image.',
  },
  MicrophonePanel: {
    fr: 'Avant toute entrée vocale, pour choisir l’appareil, vérifier le niveau et faire un essai.',
    en: 'Before any voice input, to choose the device, check the level and test.',
  },
  MobileNav: {
    fr: 'Pour la navigation principale d’une application sur téléphone : les pages les plus utilisées sous le pouce.',
    en: 'For an app’s main navigation on a phone: the most used pages under the thumb.',
  },
  NodeEditorPanel: {
    fr: 'Pour offrir un éditeur de flux complet d’un seul bloc, au lieu d’assembler la barre, le canvas et l’inspecteur.',
    en: 'To offer a complete flow editor as one block, instead of assembling the bar, canvas and inspector.',
  },
  PreferencesForm: {
    fr: 'Pour les réglages d’une personne (langue, unités, thème) enregistrés par appareil.',
    en: 'For a person’s settings (language, units, theme), saved per device.',
  },
  ProfileCard: {
    fr: 'Pour montrer qui est la personne ou le membre d’équipe, avec son rôle, partout où un nom apparaît.',
    en: 'To show who a person or team member is, with their role, wherever a name appears.',
  },
  RulesPage: {
    fr: 'Pour des automatisations que la personne active, règle par règle, avec l’historique de ce qui s’est passé.',
    en: 'For automations the person switches on rule by rule, with a history of what happened.',
  },
  Scrollbars: {
    fr: 'Rien à ajouter par composant : le thème s’applique à toute zone qui défile.',
    en: 'Nothing to add per component: the theme applies to every scrollable area.',
  },
  TimescaleControl: {
    fr: 'Pour changer l’échelle de temps d’un graphique ou d’un tableau, de la minute à la saison.',
    en: 'To change the time scale of a chart or table, from minute to season.',
  },
  WorkflowBar: {
    fr: 'Au-dessus d’un éditeur de nœuds, pour exécuter le flux et lire l’état de la dernière exécution.',
    en: 'Above a node editor, to run the flow and read the status of the last run.',
  },
};

const pattern = (
  name: string,
  fr: string,
  en: string,
  app: string,
  fr2: string,
  en2: string,
  aliases?: string[],
) =>
  doc({
    name,
    aliases,
    group: 'shell',
    what: { fr, en },
    use: PATTERN_USE[name],
    props: [],
    app,
    where: { fr: fr2, en: en2 },
    Demo: Pointer,
  });

export const MORE_DOCS = [
  doc({
    name: 'Outline',
    group: 'ui',
    what: {
      fr: 'Un contour nacré qui scintille et ondule pendant qu’on parle, au rythme du niveau de voix.',
      en: 'A pearl outline that glows and ripples while someone speaks, following the voice level.',
    },
    use: {
      fr: 'Pour signaler qu’une zone écoute ou travaille, sans changer sa disposition.',
      en: 'To show that an area is listening or working, without changing its layout.',
    },
    props: [
      ['active', 'boolean'],
      ['getLevel', '() => number'],
      ['children', 'ReactNode'],
    ],
    app: '/app/berry-sage',
    where: {
      fr: 'Une zone à l’écoute (ici, l’assistant vocal).',
      en: 'An area that listens (here, the voice assistant).',
    },
    Demo: OutlineDemo,
  }),
  doc({
    name: 'ListeningOrb',
    group: 'ui',
    what: {
      fr: 'Une bille lumineuse qui suit le niveau de la voix; elle repose, tamisée, quand le micro est coupé.',
      en: 'A glowing orb that follows the voice level; it rests dimmed when the mic is off.',
    },
    use: {
      fr: 'Pour montrer l’entrée vocale active. Toujours avec un bouton qui coupe le micro.',
      en: 'To show active voice input. Always with a button that mutes the mic.',
    },
    props: [
      ['active', 'boolean'],
      ['getLevel', '() => number'],
      ['size', 'number'],
      ['label', 'string'],
    ],
    app: '/app/berry-sage',
    where: { fr: 'Le micro de l’assistant vocal.', en: 'The voice assistant’s microphone.' },
    Demo: OrbDemo,
  }),
  doc({
    name: 'VvdIcon',
    group: 'ui',
    what: {
      fr: 'La bibliothèque d’icônes partagée, en SVG intégré : sans police ni requête réseau.',
      en: 'The shared icon library as inline SVG: no icon font, no network request.',
    },
    use: {
      fr: 'Pour une icône de la bibliothèque partagée. Un bouton garde une étiquette accessible, même avec une icône.',
      en: 'For an icon from the shared library. A button keeps an accessible label, even with an icon.',
    },
    props: [
      ['name', 'VvdIconName'],
      ['size', 'number', '16'],
      ['variant', "'outline' | 'filled'", "'outline'"],
      ['title', 'string'],
    ],
    variants: ['outline', 'filled'],
    app: '/app/operations',
    where: {
      fr: 'Dix icônes de la bibliothèque partagée.',
      en: 'Ten icons from the shared library.',
    },
    Demo: IconsDemo,
  }),
  doc({
    name: 'ImageViewer',
    group: 'data',
    what: {
      fr: 'Une visionneuse avec zoom, diaporama et couches de détection cochables.',
      en: 'A viewer with zoom, slideshow and checkable detection layers.',
    },
    use: {
      fr: 'Pour examiner une image de près, avec zoom, couches ou diaporama. Pour un simple aperçu, utilisez Lightbox.',
      en: 'To inspect an image closely, with zoom, layers or a slideshow. For a simple preview, use Lightbox.',
    },
    props: [
      ['images', 'readonly ViewerImage[]'],
      ['index', 'number'],
      ['onIndexChange', '(index: number) => void'],
      ['layers', 'readonly ImageLayer[]'],
      ['enabledLayers', 'readonly string[]'],
      ['slideshowMs', 'number', '3000'],
    ],
    states: ['empty', 'error'],
    app: '/app/grading',
    where: {
      fr: 'Les photos d’un lot, avant et après le tri.',
      en: 'A batch’s photos, before and after sorting.',
    },
    Demo: ViewerDemo,
  }),
  doc({
    name: 'Legend',
    group: 'charts',
    what: {
      fr: 'La légende d’un graphique : survol lié, masquer ou montrer une série, au clavier.',
      en: 'A chart legend: linked hover, hide or show a series, by keyboard.',
    },
    use: {
      fr: 'Pour expliquer les séries d’un graphique et les masquer ou les montrer. Aussi pour toute clé de couleurs.',
      en: 'To explain a chart’s series and hide or show them. Also for any colour key.',
    },
    props: [
      ['items', 'LegendItem[]'],
      ['hidden', 'Set<string>'],
      ['onToggle', '(id: string) => void'],
      ['active', 'string | null'],
      ['onActive', '(id: string | null) => void'],
    ],
    app: '/',
    where: {
      fr: 'Les variétés d’un graphique de rendement.',
      en: 'The varieties of a yield chart.',
    },
    Demo: LegendDemo,
  }),
  doc({
    name: 'HighlightText',
    group: 'commands',
    what: {
      fr: 'Un texte dont les lettres trouvées par la recherche floue sont mises en valeur.',
      en: 'Text with the letters found by the fuzzy search emphasised.',
    },
    use: {
      fr: 'Pour montrer pourquoi un résultat de recherche correspond. Aussi pour tout texte à surligner.',
      en: 'To show why a search result matches. Also for any text to highlight.',
    },
    props: [
      ['text', 'string'],
      ['indices', 'number[]'],
    ],
    app: '/',
    where: { fr: 'Les résultats de la palette de commandes.', en: 'The command palette results.' },
    Demo: HighlightDemo,
  }),
  pattern(
    'Dashboard',
    'Le tableau de bord : tuiles de chiffres, graphiques et listes assemblés sur une page.',
    'The dashboard: stat tiles, charts and lists assembled on one page.',
    '/',
    'La page d’accueil de l’exemple : récolte, météo, tâches et acheteurs.',
    'The sample home page: harvest, weather, tasks and buyers.',
  ),
  pattern(
    'RulesPage',
    'Une page de règles « si ceci, alors cela », avec interrupteurs et historique.',
    'A page of “if this, then that” rules, with switches and history.',
    '/automations',
    'Les automatisations : gicleurs au gel, alerte à la pluie.',
    'The automations: sprinklers on frost, alert on rain.',
    ['Automations'],
  ),
  pattern(
    'Meta',
    'Le composant d’aperçu de lien : titre, description et image de partage de chaque page.',
    'The link preview component: title, description and share image of every page.',
    '/app/operations',
    'Collez le lien d’une page de ce site dans Messenger pour voir sa carte.',
    'Paste a link to a page of this site in Messenger to see its card.',
    ['MetaTags'],
  ),
  pattern(
    'Scrollbars',
    'Les barres de défilement thématisées : suivent la peau, le clair-sombre et le filtre jaune.',
    'Themed scrollbars: they follow the skin, light and dark and the yellow filter.',
    '/app/operations',
    'Toutes les listes de cette page défilent avec elles.',
    'Every list on this page scrolls with them.',
  ),
  pattern(
    'WorkflowBar',
    'La barre d’un éditeur de nœuds : exécuter, arrêter, état de la dernière exécution.',
    'The bar of a node editor: run, stop, status of the last run.',
    '/app/irrigation',
    'Le circuit d’irrigation s’exécute d’ici.',
    'The irrigation circuit runs from here.',
  ),
  pattern(
    'NodeEditorPanel',
    'Un éditeur de nœuds complet : barre, canvas, inspecteur et enregistrement.',
    'A complete node editor: bar, canvas, inspector and saving.',
    '/app/irrigation',
    'Le réseau d’eau de la ferme, du puits aux rangées.',
    'The farm’s water network, from the well to the rows.',
  ),
  pattern(
    'AudioMixer',
    'La table de mixage : un curseur par bus, égaliseur et réverbération.',
    'The mixer: one slider per bus, equaliser and reverb.',
    '/audio',
    'Les sons de la ferme : bourdonnement des abeilles, pluie, vent.',
    'The farm sounds: bee hum, rain, wind.',
  ),
  pattern(
    'MicrophonePanel',
    'Le panneau du micro : choix de l’appareil, niveau et essai.',
    'The microphone panel: device choice, level and test.',
    '/audio/microphone',
    'Parler à l’assistant vocal.',
    'Talking to the voice assistant.',
  ),
  pattern(
    'DebugLog',
    'La console de débogage : niveaux, filtre et copie pour l’IA.',
    'The debug console: levels, filter and copy for AI.',
    '/app/operations',
    'Pour comprendre pourquoi un capteur ne répond pas.',
    'To understand why a sensor does not answer.',
  ),
  pattern(
    'ProfileCard',
    'La carte de profil : nom, photo et rôle.',
    'The profile card: name, photo and role.',
    '/app/profile',
    'Gilles, Marie-Ève, Noor, Wren et Biscuit.',
    'Gilles, Marie-Ève, Noor, Wren and Biscuit.',
  ),
  pattern(
    'PreferencesForm',
    'Le formulaire de préférences : langue, unités, thème, enregistrés par appareil.',
    'The preferences form: language, units, theme, saved per device.',
    '/app/profile',
    'Kilogrammes ou livres, degrés Celsius ou Fahrenheit.',
    'Kilograms or pounds, Celsius or Fahrenheit.',
  ),
  pattern(
    'MobileNav',
    'La barre du bas sur téléphone : les pages principales sous le pouce.',
    'The bottom bar on phones: the main pages under your thumb.',
    '/',
    'Les pages principales à portée du pouce.',
    'The main pages within reach of the thumb.',
  ),
  pattern(
    'TimescaleControl',
    'Le contrôle de l’échelle de temps : minute, heure, jour, saison.',
    'The timescale control: minute, hour, day, season.',
    '/app/operations',
    'Voir la récolte par jour ou par saison.',
    'See the harvest by day or by season.',
  ),
  pattern(
    'FileDropZone',
    'Une zone de dépôt de fichiers : glisser, coller ou parcourir.',
    'A file drop zone: drag, paste or browse.',
    '/app/operations',
    'Déposer les photos de feuilles à analyser.',
    'Dropping the leaf photos to analyse.',
  ),
  pattern(
    'AdaptivePerformancePanel',
    'Le panneau du mode économie : détecte un appareil faible et allège les animations et la 3D.',
    'The economy mode panel: spots a weak device and lightens animations and 3D.',
    '/app/operations',
    'Un vieux téléphone qui reste fluide.',
    'An old phone that stays smooth.',
  ),
  pattern(
    'BackupPanel',
    'Le panneau de sauvegarde : local, nuage ou Drive, exporter, tout supprimer.',
    'The backup panel: local, cloud or Drive, export, delete everything.',
    '/app/picking',
    'La liste de cueillette hors ligne, sauvegardée.',
    'The offline picking list, backed up.',
  ),
];
