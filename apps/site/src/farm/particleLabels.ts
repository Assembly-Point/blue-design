/**
 * particleLabels.ts: the name and the farm use of every particle preset, in French and English.
 *
 * Where it lives: apps/site/src/farm, read by the Particles page. The preset ids belong to
 * @blue-design/ui and stay stable; only the words and what each effect means on the farm change here.
 * Problem: the ui package ships English labels only, and a generic "Snow" says nothing about frost
 * alerts. Each preset needs a name a farmer would use and a job in Bleuet.
 * What it does: one entry per preset id. `Record<ParticlePreset, ...>` makes a new preset in the ui
 * package fail the typecheck until it gets a farm meaning here.
 * Gotcha: this is data, like domain.ts, so it is not in a message catalog.
 */
import type { ParticlePreset } from '@blue-design/ui';
import type { Text } from './domain';

interface PresetText {
  label: Text;
  /** What the effect means in Bleuet, one sentence. */
  use: Text;
}

const P = (labelFr: string, labelEn: string, useFr: string, useEn: string): PresetText => ({
  label: { fr: labelFr, en: labelEn },
  use: { fr: useFr, en: useEn },
});

export const PARTICLE_TEXT: Record<ParticlePreset, PresetText> = {
  dust: P(
    'Pollen',
    'Pollen',
    'Le pollen flotte dans la lumière dorée : les abeilles sont au travail dans le champ.',
    'Pollen drifts in golden light: the bees are at work in the field.',
  ),
  petals: P(
    'Floraison',
    'Blossom',
    'Les clochettes blanches du bleuetier tombent au printemps. Affiché quand un champ passe à « en fleurs ».',
    'White bells fall from the bushes in spring. Shown when a field turns to flowering.',
  ),
  snow: P(
    'Gel',
    'Frost',
    'Le gel sur les bourgeons. Accompagne l’alerte à 2 degrés, et sert aussi d’état vide calme.',
    'Frost on the buds. Goes with the 2 degree alert, and doubles as a calm empty state.',
  ),
  rain: P(
    'Pluie',
    'Rain',
    'Une bonne pluie sur les rangs : l’irrigation peut attendre.',
    'A soaking rain on the rows: irrigation can wait.',
  ),
  bees: P(
    'Abeilles',
    'Bees',
    'Un essaim de ruches louées qui butine. Chaque ruche compte pour la pollinisation.',
    'A swarm of rented hives foraging. Every hive counts toward pollination.',
  ),
  confetti: P(
    'Confettis de bleuets',
    'Blueberry confetti',
    'Une récolte terminée : des bleuets pleuvent. Part quand vous confirmez une récolte.',
    'A finished harvest: blueberries rain down. Fires when you confirm a harvest.',
  ),
  sparkle: P(
    'Rosée',
    'Dew',
    'La rosée du matin sur les baies. Une petite victoire : lot enregistré, texte copié.',
    'Morning dew on the berries. A small win: batch saved, text copied.',
  ),
  fireworks: P(
    'Festival du bleuet',
    'Blueberry festival',
    'Feux d’artifice pour le festival, un lancement, un grand moment.',
    'Fireworks for the festival, a launch, a big moment.',
  ),
  embers: P(
    'Pots à feu',
    'Smudge pots',
    'Les chaufferettes de verger qui gardent le gel loin des fleurs.',
    'Orchard heaters that keep the frost off the flowers.',
  ),
  bubbles: P(
    'Brume d’arrosage',
    'Sprinkler mist',
    'La brume des arroseurs sur les rangs : léger, joueur, de l’eau.',
    'Sprinkler mist over the rows: light, playful, water.',
  ),
  hearts: P(
    'Merci',
    'Thank you',
    'Un mot gentil d’un acheteur, une tarte favorite.',
    'A kind word from a buyer, a favourite pie.',
  ),
  stardust: P(
    'Piste du dépisteur',
    'Scout trail',
    'Une traînée qui suit le dépisteur dans les rangs. Suit votre pointeur.',
    'A trail that follows the scout through the rows. It follows your pointer.',
  ),
  fireflies: P(
    'Lucioles',
    'Fireflies',
    'Le soir dans les rangs : calme, quelque chose de vivant.',
    'Dusk in the rows: calm, something alive.',
  ),
  balloons: P(
    'Jour de marché',
    'Market day',
    'Des ballons au kiosque de la ferme, un jour de marché.',
    'Balloons at the farm stand on market day.',
  ),
  streamers: P(
    'Concours de tartes',
    'Pie contest',
    'Des serpentins pour le concours de tartes et un accueil chaleureux.',
    'Streamers for the pie contest and a warm welcome.',
  ),
  leaves: P(
    'Feuilles rouges',
    'Red leaves',
    'L’automne : les bleuetiers rougissent et la saison est finie.',
    'Autumn: the bushes turn crimson and the season is over.',
  ),
  spooky: P(
    'Tartes d’Halloween',
    'Halloween pies',
    'Le crépuscule et ses chauves-souris sur le verger, tarte à la citrouille et aux bleuets.',
    'Dusk with bats over the orchard, pumpkin and blueberry pies.',
  ),
  shootingStars: P(
    'Perséides',
    'Perseids',
    'Des étoiles filantes sur le champ, une nuit claire d’août.',
    'Shooting stars over the field on a clear August night.',
  ),
  aurora: P(
    'Aurores boréales',
    'Northern lights',
    'Une aurore au-dessus du lac Saint-Jean, nuit calme dans les rangs.',
    'Aurora over Lac-Saint-Jean, a quiet night in the rows.',
  ),
  lightning: P(
    'Alerte d’orage',
    'Storm warning',
    'Une cellule orageuse au radar : rentrez les cueilleurs.',
    'A storm cell on the radar: bring the pickers in.',
  ),
};

/** The six effects the farm leans on every week, shown first. The rest follow in the picker. */
export const FARM_FIRST: ParticlePreset[] = ['dust', 'petals', 'snow', 'rain', 'bees', 'confetti'];
