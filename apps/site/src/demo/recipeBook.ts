/**
 * recipeBook.ts: the pie recipe book, one page per recipe of PIES, with steps and a margin worked out.
 *
 * Where it lives: apps/site/src/demo. PagerDemo.tsx pages through it.
 * What it gives you: STEPS (three short steps per pie, in both languages), pieMargin (profit per pie, in
 * dollars and in percent of the shelf price) and bakeTimeLabel.
 * Gotcha: numbers (grams, minutes, degrees, prices) come from PIES in farm/domain.ts and are never retyped here.
 */
import type { PieRecipe, Text } from '../farm/domain';

const S = (fr: string, en: string): Text => ({ fr, en });

/** Three steps per recipe id. Every id in PIES must have an entry (a test checks it). */
export const STEPS: Record<string, Text[]> = {
  classic: [
    S(
      'Mélanger les bleuets, le sucre, le jus de citron et la fécule.',
      'Toss the berries with sugar, lemon juice and cornstarch.',
    ),
    S(
      'Garnir l’abaisse, couvrir, faire des fentes pour la vapeur.',
      'Fill the crust, cover, and cut slits for steam.',
    ),
    S(
      'Cuire jusqu’à ce que le jus bouillonne au centre. Laisser tiédir.',
      'Bake until the juice bubbles in the centre. Let it cool.',
    ),
  ],
  lattice: [
    S(
      'Abaisser la pâte et la couper en bandes de 2 cm.',
      'Roll out the dough and cut it into 2 cm strips.',
    ),
    S(
      'Tisser les bandes sur la garniture, une dessus, une dessous.',
      'Weave the strips over the filling, over one, under one.',
    ),
    S(
      'Badigeonner d’œuf, saupoudrer de sucre, cuire à découvert.',
      'Brush with egg, sprinkle sugar, bake uncovered.',
    ),
  ],
  crumble: [
    S(
      'Frotter beurre, avoine et cassonade jusqu’à une chapelure grossière.',
      'Rub butter, oats and brown sugar into coarse crumbs.',
    ),
    S(
      'Étaler les bleuets dans l’abaisse et couvrir de crumble.',
      'Spread the berries in the crust and top with crumble.',
    ),
    S(
      'Cuire jusqu’à ce que le dessus soit doré. Servir tiède.',
      'Bake until the top is golden. Serve warm.',
    ),
  ],
  lemon: [
    S(
      'Zester le citron, puis presser son jus sur les bleuets.',
      'Zest the lemon, then squeeze its juice over the berries.',
    ),
    S(
      'Ajouter une cuillère de fécule et laisser macérer 15 minutes.',
      'Add a spoon of cornstarch and let it sit for 15 minutes.',
    ),
    S(
      'Cuire, puis glacer d’un filet de sucre au citron.',
      'Bake, then drizzle with lemon sugar glaze.',
    ),
  ],
  maple: [
    S(
      'Remplacer la moitié du sucre par du sirop d’érable.',
      'Replace half the sugar with maple syrup.',
    ),
    S(
      'Réduire le sirop 5 minutes à feu doux avant de le verser.',
      'Reduce the syrup for 5 minutes on low heat before pouring.',
    ),
    S(
      'Cuire, puis laisser reposer une heure pour que le sirop prenne.',
      'Bake, then rest for an hour so the syrup sets.',
    ),
  ],
  hand: [
    S('Découper des cercles de pâte de 12 cm.', 'Cut the dough into 12 cm circles.'),
    S(
      'Une cuillère de garniture, replier, sceller à la fourchette.',
      'One spoon of filling, fold, seal with a fork.',
    ),
    S(
      'Cuire jusqu’à dorure. Se mange dans le champ, debout.',
      'Bake until golden. Eaten in the field, standing up.',
    ),
  ],
};

/** Profit on one pie: dollars (two decimals) and percent of the shelf price (whole number). */
export function pieMargin(pie: Pick<PieRecipe, 'costCad' | 'priceCad'>): {
  cad: number;
  percent: number;
} {
  const cad = Math.round((pie.priceCad - pie.costCad) * 100) / 100;
  const percent = pie.priceCad > 0 ? Math.round((cad / pie.priceCad) * 100) : 0;
  return { cad, percent };
}

/** "1 h 05" for 65 minutes, "45 min" under an hour. */
export function bakeTimeLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h ${String(rest).padStart(2, '0')}`;
}
