/**
 * particleLabels.ts: the name of every particle effect and what it is good for in an interface, in French and English.
 *
 * Where it lives: apps/site/src/farm, read by the Particles page. The preset ids belong to
 * @blue-design/ui and stay stable; only the words change here.
 * Problem: the ui package ships English labels only. Each preset needs a label that names the effect and
 * one sentence on the interface state it suits.
 * What it does: one entry per preset id. `Record<ParticlePreset, ...>` makes a new preset in the ui
 * package fail the typecheck until it gets a label and a use here.
 * Gotcha: this is data, like domain.ts, so it is not in a message catalog.
 */
import type { ParticlePreset } from '@blue-design/ui';
import type { Text } from './domain';

interface PresetText {
  label: Text;
  /** What the effect is good for in an interface, one sentence. */
  use: Text;
}

const P = (labelFr: string, labelEn: string, useFr: string, useEn: string): PresetText => ({
  label: { fr: labelFr, en: labelEn },
  use: { fr: useFr, en: useEn },
});

export const PARTICLE_TEXT: Record<ParticlePreset, PresetText> = {
  dust: P(
    'Poussière',
    'Dust',
    'Des grains lents dans la lumière. Une ambiance douce pour un fond de héros ou une page calme.',
    'Slow grains drifting in the light. A soft mood for a hero background or a calm page.',
  ),
  petals: P(
    'Pétales',
    'Petals',
    'Des pétales qui tombent. Marque un changement d’état positif, comme un champ qui passe à « en fleurs » dans les données fictives.',
    'Falling petals. Marks a positive change of state, such as a field turning to flowering in the sample data.',
  ),
  snow: P(
    'Neige',
    'Snow',
    'Des flocons qui tombent. Accompagne une alerte de froid, et sert aussi d’état vide calme.',
    'Falling flakes. Goes with a cold alert, and doubles as a calm empty state.',
  ),
  rain: P(
    'Pluie',
    'Rain',
    'Des gouttes en diagonale. Un état d’attente ou de chargement qui reste lisible.',
    'Slanted drops. A waiting or loading state that stays readable.',
  ),
  bees: P(
    'Abeilles',
    'Bees',
    'Un essaim qui se déplace en boucles. Montre une activité en cours, par exemple une synchronisation.',
    'A swarm moving in loops. Shows ongoing activity, such as a sync.',
  ),
  confetti: P(
    'Confettis',
    'Confetti',
    'Une pluie de confettis colorés. Part quand une action importante réussit, comme une récolte confirmée dans les données fictives.',
    'A shower of coloured confetti. Fires when an important action succeeds, such as a confirmed harvest in the sample data.',
  ),
  sparkle: P(
    'Étincelles',
    'Sparkle',
    'De petites étincelles. Une petite victoire : enregistrement réussi, texte copié.',
    'Small sparks. A small win: saved, text copied.',
  ),
  fireworks: P(
    'Feux d’artifice',
    'Fireworks',
    'Des gerbes qui éclatent. Réservé à un grand moment : un lancement, un jalon.',
    'Bursts that explode. Kept for a big moment: a launch, a milestone.',
  ),
  embers: P(
    'Braises',
    'Embers',
    'Des braises qui montent. Une chaleur ou une urgence douce, sans alarme.',
    'Embers rising. Warmth or a gentle urgency, without an alarm.',
  ),
  bubbles: P(
    'Bulles',
    'Bubbles',
    'Des bulles qui montent. Léger et joueur, pour un état de fond ou un remerciement discret.',
    'Rising bubbles. Light and playful, for a background state or a quiet thank-you.',
  ),
  hearts: P(
    'Cœurs',
    'Hearts',
    'Des cœurs qui s’élèvent. Un merci, un favori, un compliment reçu.',
    'Rising hearts. A thank-you, a favourite, a compliment received.',
  ),
  stardust: P(
    'Poussière d’étoiles',
    'Stardust',
    'Une traînée qui suit le pointeur. Aucun état à communiquer : un retour visuel du geste.',
    'A trail that follows the pointer. Carries no state: visual feedback for the gesture.',
  ),
  fireflies: P(
    'Lucioles',
    'Fireflies',
    'Des points lumineux qui clignotent. Un fond calme où quelque chose reste vivant.',
    'Blinking points of light. A calm background where something stays alive.',
  ),
  balloons: P(
    'Ballons',
    'Balloons',
    'Des ballons qui montent. Une célébration légère, par exemple l’ouverture d’un événement.',
    'Rising balloons. A light celebration, such as an event opening.',
  ),
  streamers: P(
    'Serpentins',
    'Streamers',
    'Des serpentins qui se déroulent. Un accueil chaleureux ou la fin d’un concours.',
    'Unrolling streamers. A warm welcome or the end of a contest.',
  ),
  leaves: P(
    'Feuilles',
    'Leaves',
    'Des feuilles rouges qui tombent. Un changement de saison ou la fin d’un cycle.',
    'Falling red leaves. A change of season or the end of a cycle.',
  ),
  spooky: P(
    'Chauves-souris',
    'Bats',
    'Un crépuscule peuplé de chauves-souris. Pour un thème saisonnier, comme l’Halloween.',
    'A dusk with bats. For a seasonal theme, such as Halloween.',
  ),
  shootingStars: P(
    'Étoiles filantes',
    'Shooting stars',
    'Des traits lumineux dans un ciel de nuit. Un moment rare, un vœu.',
    'Streaks of light across a night sky. A rare moment, a wish.',
  ),
  aurora: P(
    'Aurore boréale',
    'Aurora',
    'Des rubans de lumière qui ondulent. Un fond lent et apaisant pour un thème de nuit.',
    'Rippling ribbons of light. A slow, soothing background for a night theme.',
  ),
  lightning: P(
    'Éclairs',
    'Lightning',
    'Des éclairs brefs. Une alerte forte : à réserver aux états graves.',
    'Short flashes. A strong alert: keep it for severe states.',
  ),
};

/** The six effects the demos use most, shown first. The rest follow in the picker. */
export const FARM_FIRST: ParticlePreset[] = ['dust', 'petals', 'snow', 'rain', 'bees', 'confetti'];
