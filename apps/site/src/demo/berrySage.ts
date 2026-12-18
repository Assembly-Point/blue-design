/**
 * berrySage.ts: the brain of the Berry Sage, the farm assistant. It answers from the farm data, offline.
 *
 * Where it lives: apps/site/src/demo, read by Assistant.tsx.
 * Problem: an assistant demo with canned random replies feels fake. The Sage must answer the question that was
 * asked, from the same numbers the tables and the dashboard show, and give the same answer every time.
 * What it does: reads a question in French or English, finds what it is about (a pie count, a harvest date,
 * a soil pH, buyers, pests, the dog), looks the numbers up in farm/domain.ts and writes one short answer
 * in the language of the page, in the unit the grower picked (kg or lb).
 * Gotcha: there is no model and no network. A question it cannot place gets an honest "I do not know that
 * yet" with ideas of what to ask, never an invented number.
 */
import {
  BUYERS,
  DOGFOOD,
  FARM,
  FIELDS,
  type Field,
  type Lang,
  PIES,
  type PieRecipe,
  VARIETIES,
  type Variety,
} from '../farm/domain';
import { PEST_ISSUES, pestOf } from './pestIssues';
import { fold } from './workModel';

export type Units = 'metric' | 'imperial';
export type SageSource =
  'varieties' | 'fields' | 'pies' | 'buyers' | 'pests' | 'dog' | 'farm' | 'none';

export interface SageAnswer {
  text: string;
  source: SageSource;
}

/** The three questions offered as buttons. They are real: each one gets a real answer. */
export const SAGE_SUGGESTIONS: Record<Lang, readonly string[]> = {
  fr: [
    'Quand récolte-t-on les Liberty?',
    'Quel est le pH du sol au Champ du Ruisseau?',
    'Combien de tartes avec 100 kg de bleuets?',
  ],
  en: [
    'When do we harvest Liberty?',
    'What is the soil pH in Champ du Ruisseau?',
    'How many pies can 100 kg make?',
  ],
};

const KG_PER_LB = 0.45359237;
const nf =
  (lang: Lang, max = 0, min = 0) =>
  (n: number) =>
    n.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      maximumFractionDigits: max,
      minimumFractionDigits: min,
    });
const money = (lang: Lang, n: number) =>
  n.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  });

/** A weight in kilograms, written in the grower's unit. */
export function weight(kg: number, units: Units, lang: Lang): string {
  if (units === 'imperial') return `${nf(lang)(Math.round(kg / KG_PER_LB))} lb`;
  return `${nf(lang, kg < 10 ? 1 : 0)(kg)} kg`;
}

const RIPENS = {
  early: { fr: 'tôt, de la mi-juillet à la fin juillet', en: 'early, from mid to late July' },
  mid: {
    fr: 'à mi-saison, de la fin juillet au début août',
    en: 'mid-season, from late July to early August',
  },
  late: { fr: 'tard, en août', en: 'late, in August' },
} as const;

const STATUS = {
  dormant: { fr: 'au repos hivernal', en: 'dormant' },
  flowering: { fr: 'en fleurs', en: 'in flower' },
  fruiting: { fr: 'en fruits', en: 'fruiting' },
  harvesting: { fr: 'en cueillette', en: 'being picked' },
  resting: { fr: 'en jachère', en: 'resting' },
} as const;

const SEVERITY = {
  high: { fr: 'élevée', en: 'high' },
  medium: { fr: 'moyenne', en: 'medium' },
  low: { fr: 'faible', en: 'low' },
} as const;

const STOP = new Set(['champ', 'pointe', 'grand', 'butte', 'rang']);

/** The field a question names, by its full name or by a distinctive word of it. */
export function findField(q: string): Field | undefined {
  const text = fold(q);
  return (
    FIELDS.find((f) => text.includes(fold(f.name))) ??
    FIELDS.find((f) =>
      fold(f.name)
        .split(/[^a-z]+/)
        .some((w) => w.length >= 5 && !STOP.has(w) && text.includes(w)),
    )
  );
}

/** The variety a question names, by name or by id. */
export function findVariety(q: string): Variety | undefined {
  const text = fold(q);
  return (
    VARIETIES.find((v) => text.includes(fold(v.name)) || text.includes(v.id)) ??
    (/\bsauvage|\bwild/.test(text) ? VARIETIES.find((v) => v.id === 'wild') : undefined)
  );
}

const RECIPE_WORDS: [RegExp, string][] = [
  [/croisillon|lattice/, 'lattice'],
  [/crumble|avoine|\boat/, 'crumble'],
  [/citron|lemon/, 'lemon'],
  [/erable|maple/, 'maple'],
  [/chausson|hand pie|poche/, 'hand'],
];

const findRecipe = (text: string): PieRecipe =>
  PIES.find((p) => p.id === (RECIPE_WORDS.find(([re]) => re.test(text))?.[1] ?? 'classic')) ??
  (PIES[0] as PieRecipe);

/** An amount of berries in the question, in kilograms, and the unit it was written in. Without a unit, the grower's own unit is assumed. */
export function findAmount(q: string, units: Units): { kg: number; units: Units } | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(kg|kilo|kilos|kilogrammes?|lb|lbs|livres?|pounds?)?/.exec(
    fold(q),
  );
  if (!m?.[1]) return null;
  const value = Number(m[1].replace(',', '.'));
  const unit = m[2] ?? '';
  const imperial = unit ? /^(lb|lbs|livre|livres|pound|pounds)$/.test(unit) : units === 'imperial';
  return imperial ? { kg: value * KG_PER_LB, units: 'imperial' } : { kg: value, units: 'metric' };
}

function piesAnswer(q: string, lang: Lang, units: Units): SageAnswer {
  const amount = findAmount(q, units);
  if (amount === null || amount.kg <= 0) {
    return {
      source: 'pies',
      text:
        lang === 'fr'
          ? 'Dites-moi combien de bleuets vous avez, par exemple « combien de tartes avec 100 kg? ».'
          : 'Tell me how many berries you have, for example “how many pies with 100 kg?”.',
    };
  }
  const { kg } = amount;
  const recipe = findRecipe(fold(q));
  const count = Math.floor((kg * 1000) / recipe.berriesG);
  const shown = weight(kg, amount.units, lang);
  const text =
    lang === 'fr'
      ? `${shown} de bleuets donnent ${nf(lang)(count)} tartes de la recette « ${recipe.name.fr} » (${recipe.berriesG} g chacune). Sur la tablette, ça vaut environ ${money(lang, count * recipe.priceCad)}, pour un coût d’environ ${money(lang, count * recipe.costCad)}.`
      : `${shown} of berries make ${nf(lang)(count)} pies of the recipe “${recipe.name.en}” (${recipe.berriesG} g each). On the shelf that is about ${money(lang, count * recipe.priceCad)}, for a cost of about ${money(lang, count * recipe.costCad)}.`;
  return { text, source: 'pies' };
}

function harvestAnswer(q: string, lang: Lang, units: Units): SageAnswer {
  const v = findVariety(q);
  if (!v) {
    const picking = FIELDS.filter((f) => f.status === 'harvesting');
    const names = picking.map((f) => f.name).join(', ');
    return {
      source: 'fields',
      text:
        lang === 'fr'
          ? `On cueille en ce moment : ${names}. Précisez une variété (Duke, Bluecrop, Liberty, Chandler, Northland) pour sa fenêtre de récolte.`
          : `We are picking right now: ${names}. Name a variety (Duke, Bluecrop, Liberty, Chandler, Northland) for its harvest window.`,
    };
  }
  const where = FIELDS.filter((f) => f.variety === v.id);
  const places = where.map((f) => `${f.name} (${STATUS[f.status][lang]})`).join(', ');
  const text =
    lang === 'fr'
      ? `Le ${v.name} mûrit ${RIPENS[v.ripens].fr}. On le trouve ${where.length ? `à ${places}` : 'dans aucun champ planté'}. ${v.brix} °Brix, ${weight(v.yieldKg, units, lang)} par plant. ${v.note.fr}`
      : `${v.name} ripens ${RIPENS[v.ripens].en}. You will find it ${where.length ? `in ${places}` : 'in no planted field'}. ${v.brix} °Brix, ${weight(v.yieldKg, units, lang)} per bush. ${v.note.en}`;
  return { text, source: 'varieties' };
}

function phAnswer(q: string, lang: Lang): SageAnswer {
  const f = findField(q);
  if (!f) {
    const phs = FIELDS.map((x) => x.soilPh);
    const lo = nf(lang, 1, 1)(Math.min(...phs));
    const hi = nf(lang, 1, 1)(Math.max(...phs));
    return {
      source: 'fields',
      text:
        lang === 'fr'
          ? `Nos six champs sont entre pH ${lo} et ${hi}. Le bleuet aime 4,5 à 5,5. Nommez un champ pour sa valeur exacte.`
          : `Our six fields sit between pH ${lo} and ${hi}. Blueberries like 4.5 to 5.5. Name a field for its exact value.`,
    };
  }
  const ok = f.soilPh >= 4.5 && f.soilPh <= 5.5;
  const ph = nf(lang, 1, 1)(f.soilPh);
  const text =
    lang === 'fr'
      ? `Le pH du sol du ${f.name} est de ${ph}. ${ok ? 'C’est dans la plage idéale du bleuet (4,5 à 5,5).' : 'C’est hors de la plage idéale (4,5 à 5,5): prévoyez un amendement.'}`
      : `The soil pH in ${f.name} is ${ph}. ${ok ? 'That is inside the ideal blueberry range (4.5 to 5.5).' : 'That is outside the ideal range (4.5 to 5.5): plan a soil amendment.'}`;
  return { text, source: 'fields' };
}

function buyersAnswer(lang: Lang, units: Units): SageAnswer {
  const total = BUYERS.reduce((sum, b) => sum + b.kgPerWeek, 0);
  const list = BUYERS.map((b) => `${b.name} (${weight(b.kgPerWeek, units, lang)})`).join(', ');
  return {
    source: 'buyers',
    text:
      lang === 'fr'
        ? `Quatre acheteurs réguliers, ${weight(total, units, lang)} par semaine en tout : ${list}.`
        : `Four regular buyers, ${weight(total, units, lang)} a week in all: ${list}.`,
  };
}

function pestsAnswer(lang: Lang): SageAnswer {
  const open = PEST_ISSUES.filter((i) => i.status !== 'resolved');
  const worst = open.find((i) => pestOf(i)?.severity === 'high');
  const pest = worst ? pestOf(worst) : undefined;
  const text =
    lang === 'fr'
      ? `${open.length} signalements ouverts sur ${PEST_ISSUES.length}.${pest ? ` Le plus grave : ${pest.name.fr.toLowerCase()} (gravité ${SEVERITY[pest.severity].fr}).` : ''}`
      : `${open.length} of ${PEST_ISSUES.length} sightings are still open.${pest ? ` The worst: ${pest.name.en.toLowerCase()} (${SEVERITY[pest.severity].en} severity).` : ''}`;
  return { text, source: 'pests' };
}

function farmAnswer(lang: Lang): SageAnswer {
  const bushes = FIELDS.reduce((s, f) => s + f.bushes, 0);
  const ha = FIELDS.reduce((s, f) => s + f.hectares, 0);
  return {
    source: 'farm',
    text:
      lang === 'fr'
        ? `${FARM.name} compte ${nf(lang)(bushes)} plants sur ${nf(lang, 1)(ha)} hectares, répartis en ${FIELDS.length} champs, depuis ${FARM.founded}.`
        : `${FARM.name} has ${nf(lang)(bushes)} bushes on ${nf(lang, 1)(ha)} hectares, split into ${FIELDS.length} fields, since ${FARM.founded}.`,
  };
}

function unknownAnswer(lang: Lang): SageAnswer {
  return {
    source: 'none',
    text:
      lang === 'fr'
        ? `Je ne sais pas encore répondre à ça, et je préfère ne rien inventer. Essayez : « ${SAGE_SUGGESTIONS.fr[0]} »`
        : `I do not know that yet, and I would rather not make it up. Try: “${SAGE_SUGGESTIONS.en[0]}”`,
  };
}

/** The Sage's answer to a question. Same question, same answer, always. */
export function answer(question: string, lang: Lang, units: Units = 'metric'): SageAnswer {
  const q = fold(question);
  if (/\b(tartes?|pies?|chaussons?)\b/.test(q)) return piesAnswer(question, lang, units);
  if (/chien|\bdogs?\b|biscuit|dogfood/.test(q)) {
    return { text: `${DOGFOOD.card[lang]}`, source: 'dog' };
  }
  if (/\bph\b|acid|\bsol\b|soil/.test(q)) return phAnswer(question, lang);
  if (/recolt|harvest|cueill|\bpick|murit|mature|ripe|\bmur\b/.test(q)) {
    return harvestAnswer(question, lang, units);
  }
  if (
    /ravageur|\bpests?\b|maladie|disease|drosophile|moniliose|etourneau|starling|maggot|mouche/.test(
      q,
    )
  ) {
    return pestsAnswer(lang);
  }
  if (
    /acheteur|achet|\bbuy|vend|\bsell|commande|\border|coop|marche|market|restaurant|confiture|\bjam/.test(
      q,
    )
  ) {
    return buyersAnswer(lang, units);
  }
  if (/buisson|\bbush|plants\b|hectare|ferme|\bfarm\b/.test(q)) return farmAnswer(lang);
  return unknownAnswer(lang);
}
