/**
 * spinnerTasks.ts: the berry chore each spinner stands for on the demo front page.
 *
 * Where it lives: apps/site/src/demo, read by FarmSpinners.
 * Problem: the ui package names its spinners after how they look ("Comet ring", "Equalizer"). In Bleuet a
 * loader is waiting for a chore, so each one is named after the chore it would show.
 * What it does: one {fr, en} name per spinner kind. `Record<SpinnerKind, ...>` makes a new spinner in the ui
 * package fail the typecheck until it gets a chore here.
 */
import type { SpinnerKind } from '@blue-design/ui';
import type { Text } from '../farm/domain';

const T = (fr: string, en: string): Text => ({ fr, en });

export const SPINNER_TASKS: Record<SpinnerKind, Text> = {
  ring: T('Triage des baies', 'Sorting the berries'),
  dual: T('Tamisage', 'Sieving'),
  material: T('Pesée du lot', 'Weighing the batch'),
  dots: T('Ratissage des rangs', 'Raking the rows'),
  bounce: T('Test de rebond', 'Bounce test'),
  bars: T('Remplissage des caisses', 'Filling the crates'),
  orbit: T('Tournée des ruches', 'Round of the hives'),
  atom: T('Pollinisation', 'Pollinating'),
  ripple: T('Arrosage', 'Watering'),
  pulse: T('Maturation', 'Ripening'),
  grid: T('Plantation des plants', 'Planting out'),
  flip: T('Étiquetage des lots', 'Labelling batches'),
  fold: T('Pliage des boîtes à tarte', 'Folding pie boxes'),
  morph: T('Cuisson de la garniture', 'Cooking the filling'),
  heart: T('Biscuit approuve', 'Biscuit approves'),
  triangle: T('Pose des filets', 'Hanging the nets'),
  square: T('Tracé des rangs', 'Marking the rows'),
  dna: T('Bouturage', 'Taking cuttings'),
  radar: T('Dépistage des ravageurs', 'Scouting for pests'),
  ball: T('Chargement du camion', 'Loading the truck'),
  clock: T('Refroidissement des baies', 'Chilling the berries'),
  pacman: T('Biscuit goûte le lot', 'Biscuit tastes the batch'),
  spiral: T('Brassage de la confiture', 'Stirring the jam'),
};
