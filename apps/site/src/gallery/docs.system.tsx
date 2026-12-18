/**
 * docs.system.tsx: documentation and live demos of the menus, feedback and 3D parts of the system.
 *
 * Where it lives: apps/site/src/gallery. Collected by registry.ts.
 * Problem: toasts, confirmations and menus are only understood when you trigger them.
 * What it does: SearchBox, Palette, KebabMenu, Kbd (commands); ToastHost, NotificationBell, AsyncButton,
 * InlineConfirm, ConfirmSheet, Sheet, ErrorBlock, OfflineStrip (feedback); Scene3D (three), all with farm stories.
 * Gotcha: the 3D scene is loaded lazily and only when its section scrolls into view.
 */
import { Kbd, KebabMenu, openCommandPalette, SearchBox } from '@blue-design/commands';
import {
  AsyncButton,
  ConfirmSheet,
  ErrorBlock,
  InlineConfirm,
  NotificationBell,
  OfflineStrip,
  Sheet,
  toasts,
} from '@blue-design/feedback';
import { Button } from '@blue-design/ui';
import {
  BellRing,
  CloudRain,
  Copy,
  Pencil,
  Search,
  Snowflake,
  Sprout,
  Trash2,
  Undo2,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { FIELDS } from '../farm/domain';
import { useLang } from '../useLang';
import { doc } from './types';
import { useTx } from './useTx';

const Scene3D = lazy(() => import('../demo/Scene3D'));

function SearchDemo() {
  const x = useTx();
  const [q, setQ] = useState('');
  const found = FIELDS.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="grid max-w-sm gap-2">
      <SearchBox
        value={q}
        onChange={setQ}
        placeholder={x('Chercher un champ', 'Search a field')}
        lang={useLang()}
      />
      <ul className="m-0 list-none p-0 text-sm text-mute">
        {found.map((f) => (
          <li key={f.id}>{f.name}</li>
        ))}
        {found.length === 0 ? (
          <li>{x('Aucun champ ne correspond.', 'No field matches.')}</li>
        ) : null}
      </ul>
    </div>
  );
}

function PaletteDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <Button icon={<Search className="size-4" />} onClick={openCommandPalette}>
        {x('Ouvrir la palette', 'Open the palette')}
      </Button>
      <Kbd combo="Mod+K" />
      <span className="text-mute">
        {x('Essayez : « récolte », « tarte », « gel ».', 'Try: “harvest”, “pie”, “frost”.')}
      </span>
    </div>
  );
}

function KebabDemo() {
  const x = useTx();
  const [last, setLast] = useState('');
  const say = (fr: string, en: string) => () => setLast(x(fr, en));
  return (
    <div className="flex items-center gap-3 text-sm">
      <span>{FIELDS[0]?.name}</span>
      <KebabMenu
        label={x('Actions du champ', 'Field actions')}
        items={[
          {
            id: 'edit',
            label: x('Modifier', 'Edit'),
            icon: Pencil,
            run: say('Fiche ouverte', 'Card opened'),
          },
          {
            id: 'copy',
            label: x('Dupliquer', 'Duplicate'),
            icon: Copy,
            run: say('Champ dupliqué', 'Field duplicated'),
          },
          {
            id: 'del',
            label: x('Arracher', 'Pull out'),
            icon: Trash2,
            danger: true,
            separatorBefore: true,
            run: say('Rien n’a été arraché', 'Nothing was pulled out'),
          },
        ]}
      />
      <span className="text-mute">{last}</span>
    </div>
  );
}

function KbdDemo() {
  const x = useTx();
  return (
    <ul className="m-0 grid list-none gap-2 p-0 text-sm">
      <li className="flex items-center gap-3">
        <Kbd combo="Mod+K" />
        {x('Chercher n’importe quoi', 'Search anything')}
      </li>
      <li className="flex items-center gap-3">
        <Kbd combo="Mod+Z" />
        {x('Annuler le dernier arrosage', 'Undo the last watering')}
      </li>
      <li className="flex items-center gap-3">
        <Kbd combo="X" />
        {x('Allumer la loupe du design', 'Turn on the design lens')}
      </li>
    </ul>
  );
}

function ToastDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        icon={<Snowflake className="size-4" />}
        onClick={() =>
          toasts.show({
            level: 'warning',
            title: x('Gel cette nuit', 'Frost tonight'),
            body: x(
              '-2 °C à 4 h. Les gicleurs sont prêts.',
              '-2 °C at 4 am. The sprinklers are ready.',
            ),
          })
        }
      >
        {x('Annoncer le gel', 'Announce the frost')}
      </Button>
      <Button
        icon={<Undo2 className="size-4" />}
        onClick={() =>
          toasts.undoable({
            title: x('Rangée 4 sautée', 'Row 4 skipped'),
            onUndo: () =>
              toasts.show({ level: 'success', title: x('Rangée 4 rétablie', 'Row 4 restored') }),
          })
        }
      >
        {x('Sauter la rangée 4', 'Skip row 4')}
      </Button>
    </div>
  );
}

function BellDemo() {
  const x = useTx();
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <NotificationBell />
      <span className="text-mute">
        {x(
          'La cloche garde les avis : pluie, gel, commandes.',
          'The bell keeps the notices: rain, frost, orders.',
        )}
      </span>
      <Button
        icon={<BellRing className="size-4" />}
        onClick={() =>
          toasts.show({
            level: 'info',
            title: x('Pluie prévue demain', 'Rain forecast tomorrow'),
            body: x('12 mm sur le Lac-Saint-Jean.', '12 mm over Lac-Saint-Jean.'),
          })
        }
      >
        {x('Ajouter un avis', 'Add a notice')}
      </Button>
      <CloudRain className="size-4 text-mute" aria-hidden />
    </div>
  );
}

function AsyncDemo() {
  const x = useTx();
  return (
    <AsyncButton
      action={(signal) =>
        new Promise<string>((resolve, reject) => {
          const timer = window.setTimeout(() => resolve('ok'), 1200);
          signal.addEventListener('abort', () => {
            window.clearTimeout(timer);
            reject(new DOMException('aborted', 'AbortError'));
          });
        })
      }
      icon={<Sprout className="size-4" />}
      doneLabel={x('Commande envoyée', 'Order sent')}
    >
      {x('Commander des plants', 'Order bushes')}
    </AsyncButton>
  );
}

function InlineConfirmDemo() {
  const x = useTx();
  const [gone, setGone] = useState(false);
  return gone ? (
    <p className="m-0 text-sm text-mute">
      {x('Le champ a été retiré (pour de faux).', 'The field was removed (pretend).')}
    </p>
  ) : (
    <InlineConfirm
      label={x('Retirer le Champ du Lac', 'Remove Champ du Lac')}
      message={x(
        'Cela retire 3 800 buissons de la carte.',
        'This removes 3,800 bushes from the map.',
      )}
      word={x('LAC', 'LAKE')}
      onConfirm={() => setGone(true)}
    />
  );
}

function ConfirmSheetDemo() {
  const x = useTx();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={() => setOpen(true)}>
        {x('Vider la chambre froide', 'Empty the cold room')}
      </Button>
      <ConfirmSheet
        open={open}
        title={x('Vider la chambre froide?', 'Empty the cold room?')}
        message={x('Les 2 100 kg partent chez la coopérative.', 'The 2,100 kg go to the co-op.')}
        confirmLabel={x('Vider', 'Empty')}
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

function SheetDemo() {
  const x = useTx();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={<Sprout className="size-4" />} onClick={() => setOpen(true)}>
        {x('Fiche du Champ du Ruisseau', 'Champ du Ruisseau card')}
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title={FIELDS[0]?.name ?? ''}>
        <p className="m-0 text-sm">
          {x(
            `${FIELDS[0]?.bushes ?? 0} buissons, pH ${FIELDS[0]?.soilPh ?? 0}. Sur téléphone, la fiche monte du bas.`,
            `${FIELDS[0]?.bushes ?? 0} bushes, pH ${FIELDS[0]?.soilPh ?? 0}. On a phone, the card slides up from the bottom.`,
          )}
        </p>
      </Sheet>
    </>
  );
}

function ErrorDemo() {
  const x = useTx();
  const [tries, setTries] = useState(0);
  return (
    <ErrorBlock
      error={
        new Error(
          x(
            'La chambre froide ne répond pas (capteur 3).',
            'The cold room does not answer (sensor 3).',
          ),
        )
      }
      onRetry={() => setTries(tries + 1)}
      context={{ route: '/dashboard' }}
      title={tries ? x(`Essai ${tries + 1} échoué`, `Try ${tries + 1} failed`) : undefined}
    />
  );
}

function OfflineDemo() {
  const x = useTx();
  return (
    <div className="grid gap-2 text-sm">
      <OfflineStrip variant="pill" />
      <p className="m-0 text-mute">
        {x(
          'Dans le champ, sans réseau, la liste de cueillette continue. Coupez le réseau pour voir cette pastille.',
          'In the field with no signal, the picking list keeps working. Go offline to see this pill.',
        )}
      </p>
    </div>
  );
}

function SceneDemo() {
  const x = useTx();
  return (
    <div className="min-h-[24rem]">
      <Suspense
        fallback={
          <p className="m-0 p-4 text-sm text-mute">
            {x('Le verger pousse…', 'The orchard is growing…')}
          </p>
        }
      >
        <Scene3D />
      </Suspense>
    </div>
  );
}

export const SYSTEM_DOCS = [
  doc({
    name: 'SearchBox',
    group: 'commands',
    what: {
      fr: 'Un champ de recherche thématisé, avec cible tactile de 44 px, pour les listes et les palettes.',
      en: 'A themed search field with a 44 px touch target, for lists and palettes.',
    },
    use: {
      fr: 'Pour filtrer une liste ou alimenter une palette. Pour une recherche globale, utilisez Palette.',
      en: 'To filter a list or feed a palette. For a global search, use Palette.',
    },
    props: [
      ['value', 'string'],
      ['onChange', '(value: string) => void'],
      ['placeholder', 'string'],
      ['label', 'string'],
      ['autoFocus', 'boolean', 'false'],
    ],
    states: ['empty'],
    app: '/',
    where: { fr: 'Trouver un champ par son nom.', en: 'Find a field by name.' },
    Demo: SearchDemo,
  }),
  doc({
    name: 'Palette',
    aliases: ['CommandPalette', 'PaletteHost'],
    group: 'commands',
    what: {
      fr: 'La palette de commandes Ctrl+K : recherche floue, mode IA, récents et raccourcis.',
      en: 'The Ctrl+K command palette: fuzzy search, AI mode, recents and shortcuts.',
    },
    use: {
      fr: 'Pour atteindre n’importe quelle page ou action au clavier. Toute action importante devrait y figurer.',
      en: 'To reach any page or action by keyboard. Every important action should appear in it.',
    },
    props: [
      ['variant', 'PaletteVariantId', "'spotlight'"],
      ['shortcut', '(e: KeyboardEvent) => boolean'],
      ['registry', 'CommandRegistry'],
    ],
    states: ['empty', 'loading'],
    app: '/',
    where: {
      fr: 'Aller à n’importe quelle page ou action de l’exemple.',
      en: 'Jump to any page or action of the sample.',
    },
    Demo: PaletteDemo,
  }),
  doc({
    name: 'KebabMenu',
    aliases: ['ContextMenu', 'AppContextMenu'],
    group: 'commands',
    what: {
      fr: 'Un menu d’actions : bouton à trois points, clic droit ou appui long, avec raccourcis et sous-menus.',
      en: 'An action menu: three-dot button, right-click or long press, with shortcuts and submenus.',
    },
    use: {
      fr: 'Pour regrouper les actions secondaires d’une ligne ou d’une carte. Les actions principales restent visibles.',
      en: 'To group the secondary actions of a row or a card. Primary actions stay visible.',
    },
    props: [
      ['items', 'MenuItem[]'],
      ['label', 'string'],
      ['lang', "'fr' | 'en'"],
    ],
    app: '/app/operations',
    where: {
      fr: 'Les actions d’un champ : modifier, dupliquer, arracher.',
      en: 'A field’s actions: edit, duplicate, pull out.',
    },
    Demo: KebabDemo,
  }),
  doc({
    name: 'Kbd',
    group: 'commands',
    what: {
      fr: 'Une touche ou une combinaison, écrite pour le système de la personne (Ctrl ou Cmd).',
      en: 'A key or combination, written for the person’s system (Ctrl or Cmd).',
    },
    use: {
      fr: 'Pour écrire un raccourci dans un texte, un menu ou une info-bulle. Montre Cmd sur Mac, Ctrl ailleurs.',
      en: 'To write a shortcut in a text, a menu or a tooltip. Shows Cmd on Mac, Ctrl elsewhere.',
    },
    props: [['combo', 'string']],
    app: '/app/profile',
    where: {
      fr: 'Les raccourcis affichés dans les menus et la palette.',
      en: 'The shortcuts shown in menus and the palette.',
    },
    Demo: KbdDemo,
  }),
  doc({
    name: 'ToastHost',
    aliases: ['Toast', 'Toasts'],
    group: 'feedback',
    what: {
      fr: 'Les messages brefs : Annuler sur une action réversible, pause au survol, une seule pile.',
      en: 'Short messages: Undo on a reversible action, pause on hover, one stack.',
    },
    use: {
      fr: 'Pour confirmer un geste ou en offrir l’annulation. Un message important qui doit rester utilise Alert.',
      en: 'To confirm an action or offer to undo it. An important message that must stay uses Alert.',
    },
    props: [
      ['variant', "'toast' | 'undo' | 'rail'", "'toast'"],
      ['store', 'ToastStore'],
      ['max', 'number', '4'],
      ['top', 'number'],
    ],
    variants: ['toast', 'undo', 'rail'],
    app: '/app/operations',
    where: {
      fr: 'Gel annoncé, rangée sautée, et un Annuler pour se raviser.',
      en: 'Frost announced, a row skipped, and an Undo to change your mind.',
    },
    Demo: ToastDemo,
  }),
  doc({
    name: 'NotificationBell',
    aliases: ['Bell'],
    group: 'feedback',
    what: {
      fr: 'Une cloche avec compteur et boîte de réception : recherche, filtres, lu et non lu.',
      en: 'A bell with a count and an inbox: search, filters, read and unread.',
    },
    use: {
      fr: 'Pour garder une trace des avis passés, lus ou non. Pas pour les erreurs qui bloquent le travail.',
      en: 'To keep a record of past notices, read or unread. Not for errors that block work.',
    },
    props: [
      ['variant', "'popover' | 'panel'", "'popover'"],
      ['store', 'NotificationStore'],
      ['onNavigate', '(href: string) => void'],
    ],
    variants: ['popover', 'panel'],
    states: ['empty'],
    app: '/app/operations',
    where: {
      fr: 'Les avis de la ferme : pluie, gel, commandes des acheteurs.',
      en: 'The farm notices: rain, frost, buyer orders.',
    },
    Demo: BellDemo,
  }),
  doc({
    name: 'AsyncButton',
    group: 'feedback',
    what: {
      fr: 'Un bouton qui gère l’attente, le succès, l’échec avec reprise et l’annulation.',
      en: 'A button that handles waiting, success, failure with retry, and cancel.',
    },
    use: {
      fr: 'Pour un geste qui prend du temps et peut échouer. Montre l’attente, le succès ou l’échec avec reprise.',
      en: 'For an action that takes time and can fail. Shows waiting, success or failure with retry.',
    },
    props: [
      ['action', '(signal: AbortSignal) => Promise<T>'],
      ['icon', 'ReactNode'],
      ['doneLabel', 'string'],
      ['tone', "'plain' | 'primary' | 'danger'", "'primary'"],
      ['onDone', '(data: T) => void'],
    ],
    states: ['loading', 'error'],
    app: '/app/operations',
    where: {
      fr: 'Commander des plants chez la pépinière.',
      en: 'Ordering bushes from the nursery.',
    },
    Demo: AsyncDemo,
  }),
  doc({
    name: 'InlineConfirm',
    group: 'feedback',
    what: {
      fr: 'Une confirmation sur place, avec un mot à taper pour les gestes sans retour.',
      en: 'A confirmation in place, with a word to type for gestures with no way back.',
    },
    use: {
      fr: 'Pour confirmer un geste destructif sur place. Pour un geste qui touche d’autres personnes, utilisez ConfirmSheet.',
      en: 'To confirm a destructive action in place. For an action that affects other people, use ConfirmSheet.',
    },
    props: [
      ['label', 'string'],
      ['message', 'ReactNode'],
      ['word', 'string'],
      ['onConfirm', '() => void'],
      ['onCancel', '() => void'],
    ],
    states: ['disabled'],
    app: '/app/operations',
    where: {
      fr: 'Retirer un champ de la carte demande de taper LAC.',
      en: 'Removing a field from the map asks you to type LAKE.',
    },
    Demo: InlineConfirmDemo,
  }),
  doc({
    name: 'ConfirmSheet',
    group: 'feedback',
    what: {
      fr: 'Une confirmation en fenêtre, pour ce qui touche d’autres personnes.',
      en: 'A confirmation in a popup, for what affects other people.',
    },
    use: {
      fr: 'Pour confirmer un geste lourd de conséquences, avec son effet décrit. Un geste léger se défait avec Annuler.',
      en: 'To confirm a high consequence action, with its effect described. A light action is undone with Undo.',
    },
    props: [
      ['open', 'boolean'],
      ['title', 'string'],
      ['message', 'ReactNode'],
      ['word', 'string'],
      ['confirmLabel', 'string'],
      ['onConfirm', '() => void'],
      ['onCancel', '() => void'],
    ],
    app: '/app/operations',
    where: {
      fr: 'Vider la chambre froide vers la coopérative.',
      en: 'Emptying the cold room to the co-op.',
    },
    Demo: ConfirmSheetDemo,
  }),
  doc({
    name: 'Sheet',
    group: 'feedback',
    what: {
      fr: 'Une fenêtre qui monte du bas sur téléphone ou s’affiche au centre, avec focus géré.',
      en: 'A popup that slides up on phones or shows centred, with managed focus.',
    },
    use: {
      fr: 'Pour un contenu secondaire qui monte du bas sur téléphone et s’affiche au centre ailleurs.',
      en: 'For secondary content that rises from the bottom on a phone and shows centred elsewhere.',
    },
    props: [
      ['open', 'boolean'],
      ['onClose', '() => void'],
      ['title', 'string'],
      ['placement', "'bottom' | 'centered'", "'bottom'"],
      ['backToClose', 'boolean', 'true'],
    ],
    variants: ['bottom', 'centered'],
    app: '/app/operations',
    where: {
      fr: 'La fiche d’un champ, qui monte sur le téléphone.',
      en: 'A field’s card, sliding up on the phone.',
    },
    Demo: SheetDemo,
  }),
  doc({
    name: 'ErrorBlock',
    group: 'feedback',
    what: {
      fr: 'Une erreur lisible avec « Copier pour l’IA » (erreur, route, version) et reprise.',
      en: 'A readable error with “Copy for AI” (error, route, build) and retry.',
    },
    use: {
      fr: 'Pour une erreur qui empêche d’afficher une vue. Dites ce qui s’est passé, puis offrez la reprise et la copie du rapport.',
      en: 'For an error that prevents a view from showing. Say what happened, then offer retry and copying the report.',
    },
    props: [
      ['error', 'unknown'],
      ['title', 'string'],
      ['context', 'ErrorContext'],
      ['onRetry', '() => void'],
    ],
    states: ['error'],
    app: '/status',
    where: {
      fr: 'Le capteur de la chambre froide ne répond pas.',
      en: 'The cold room sensor does not answer.',
    },
    Demo: ErrorDemo,
  }),
  doc({
    name: 'OfflineStrip',
    group: 'feedback',
    what: {
      fr: 'Une bande ou une pastille qui apparaît hors ligne et compte les changements en attente.',
      en: 'A strip or pill that shows when offline and counts pending changes.',
    },
    use: {
      fr: 'Pour dire qu’il n’y a plus de réseau, que le travail continue et combien de changements attendent.',
      en: 'To say the network is gone, that work continues and how many changes are waiting.',
    },
    props: [
      ['queue', 'PendingQueue<T>'],
      ['variant', "'strip' | 'pill'", "'strip'"],
    ],
    variants: ['strip', 'pill'],
    states: ['empty'],
    app: '/app/picking',
    where: {
      fr: 'La liste de cueillette qui continue sans réseau.',
      en: 'The picking list that keeps going with no signal.',
    },
    Demo: OfflineDemo,
  }),
  doc({
    name: 'Viewport3D',
    wide: true,
    aliases: ['Scene3D', 'Scene', 'MapExtrusion'],
    group: 'three',
    what: {
      fr: 'Une scène 3D (React Three Fiber) avec éclairage, sélection, grille, panneau de qualité adaptative et carte extrudée.',
      en: 'A 3D scene (React Three Fiber) with lighting, picking, a grid, an adaptive quality panel and an extruded map.',
    },
    use: {
      fr: 'Pour une scène 3D interactive. Prévoyez toujours un équivalent texte et laissez le niveau de qualité s’adapter.',
      en: 'For an interactive 3D scene. Always provide a text equivalent and let the quality tier adapt.',
    },
    props: [
      ['quality', "'auto' | QualityTier", "'auto'"],
      ['camera', '{ position, fov }'],
      ['transparent', 'boolean', 'false'],
      ['stats', 'boolean', 'false'],
      ['label', 'string'],
      ['grid', 'boolean', 'true'],
      ['toolbar', 'boolean', 'true'],
      ['qualityPanel', 'boolean', 'true'],
      ['height', 'number | string', '360'],
    ],
    states: ['loading', 'error'],
    app: '/app/orchard',
    where: {
      fr: 'Le verger : buissons, baies mûrissantes et rangées.',
      en: 'The orchard: bushes, ripening berries and rows.',
    },
    Demo: SceneDemo,
  }),
];
