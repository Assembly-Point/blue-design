/**
 * playGame.i18n.ts: the strings of the 3D scene editor (Mini Unity) and of the chess board. French is the source.
 *
 * Where it lives: apps/site/src/demo. Used by MiniUnityDemo.tsx, miniUnityScene.ts callers and ChessBoardDemo.tsx.
 * Gotcha: keep both languages on the same keys. Variety and field names come from farm/domain.ts, not here.
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

const NB = '\u00A0';

export const playGameMessages = defineMessages(
  {
    'Play.Unity.Title': 'Scène 3D : simulateur de rangée',
    'Play.Unity.Status.Editing': 'Édition',
    'Play.Unity.Status.Playing': 'Simulation en cours',
    'Play.Unity.Play.Action': 'Lancer la simulation',
    'Play.Unity.Stop.Action': 'Arrêter et remettre en place',
    'Play.Unity.Scene.Label': 'Scène 3D : rangée de bleuetiers',
    'Play.Unity.Object.Floor': 'Sol de la rangée',
    'Play.Unity.Object.Bed': 'Plate-bande',
    'Play.Unity.Object.Bush': 'Bleuetier {n}',
    'Play.Unity.Object.Berry': 'Baie {n}',
    'Play.Unity.Object.Bee': 'Abeille {n}',
    'Play.Unity.Tag.Ground': 'Sol',
    'Play.Unity.Tag.Bush': 'Plant',
    'Play.Unity.Tag.Berry': 'Baie',
    'Play.Unity.Tag.Bee': 'Abeille',
    'Play.Unity.Section.General': 'Général',
    'Play.Unity.Section.Transform': 'Position et taille',
    'Play.Unity.Section.Physics': 'Physique',
    'Play.Unity.Field.Name': 'Nom',
    'Play.Unity.Field.Color': 'Couleur',
    'Play.Unity.Field.Px': 'Position X',
    'Play.Unity.Field.Py': 'Position Y',
    'Play.Unity.Field.Pz': 'Position Z',
    'Play.Unity.Field.Sx': 'Largeur',
    'Play.Unity.Field.Sy': 'Hauteur',
    'Play.Unity.Field.Sz': 'Profondeur',
    'Play.Unity.Field.Mass': 'Masse (kg)',
    'Play.Unity.Field.Bounce': 'Rebond',
    'Play.Chess.Title': 'Plateau d’échecs : thème bleuets',
    'Play.Chess.Flip.Action': 'Retourner le plateau',
    'Play.Chess.Legend': `Blancs${NB}: les Duke (tôt et fiables). Noirs${NB}: les Étourneaux (ils piquent les baies).`,
    'Play.Chess.Start.Title': 'Le verger se range',
    'Play.Chess.Start.Caption': 'Position de départ, avant la première cueillette.',
    'Play.Chess.Duke.Title': 'Ouverture Duke contre Étourneau',
    'Play.Chess.Duke.Caption': `Après 3...Fc5${NB}: l’étourneau a repéré le fou blanc, qui garde les baies.`,
    'Play.Chess.Endgame.Title': 'Finale du dernier plant',
    'Play.Chess.Endgame.Caption':
      'Un roi et un pion contre un roi. Comme le dernier bleuetier de la Butte.',
  },
  {
    'Play.Unity.Title': '3D scene: row simulator',
    'Play.Unity.Status.Editing': 'Editing',
    'Play.Unity.Status.Playing': 'Simulation running',
    'Play.Unity.Play.Action': 'Run the simulation',
    'Play.Unity.Stop.Action': 'Stop and put everything back',
    'Play.Unity.Scene.Label': '3D scene: blueberry row',
    'Play.Unity.Object.Floor': 'Row soil',
    'Play.Unity.Object.Bed': 'Raised bed',
    'Play.Unity.Object.Bush': 'Bush {n}',
    'Play.Unity.Object.Berry': 'Berry {n}',
    'Play.Unity.Object.Bee': 'Bee {n}',
    'Play.Unity.Tag.Ground': 'Ground',
    'Play.Unity.Tag.Bush': 'Plant',
    'Play.Unity.Tag.Berry': 'Berry',
    'Play.Unity.Tag.Bee': 'Bee',
    'Play.Unity.Section.General': 'General',
    'Play.Unity.Section.Transform': 'Position and size',
    'Play.Unity.Section.Physics': 'Physics',
    'Play.Unity.Field.Name': 'Name',
    'Play.Unity.Field.Color': 'Colour',
    'Play.Unity.Field.Px': 'Position X',
    'Play.Unity.Field.Py': 'Position Y',
    'Play.Unity.Field.Pz': 'Position Z',
    'Play.Unity.Field.Sx': 'Width',
    'Play.Unity.Field.Sy': 'Height',
    'Play.Unity.Field.Sz': 'Depth',
    'Play.Unity.Field.Mass': 'Mass (kg)',
    'Play.Unity.Field.Bounce': 'Bounce',
    'Play.Chess.Title': 'Chess board: blueberry theme',
    'Play.Chess.Flip.Action': 'Flip the board',
    'Play.Chess.Legend':
      'White: the Dukes (early and reliable). Black: the Starlings (they peck the berries).',
    'Play.Chess.Start.Title': 'The orchard lines up',
    'Play.Chess.Start.Caption': 'Starting position, before the first picking.',
    'Play.Chess.Duke.Title': 'Duke versus Starling opening',
    'Play.Chess.Duke.Caption':
      'After 3...Bc5: the starling has spotted the white bishop guarding the berries.',
    'Play.Chess.Endgame.Title': 'Endgame of the last bush',
    'Play.Chess.Endgame.Caption':
      'A king and a pawn against a king. Like the last bush on the Butte.',
  },
);

export const { useT: usePlayGameT } = createI18n(playGameMessages);
