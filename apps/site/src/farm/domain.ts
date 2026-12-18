/**
 * domain.ts: the one fictional blueberry farm every page, demo and table of the site is about.
 *
 * Where it lives: apps/site/src/farm. Read by the demos, the tables, the kanban, the docs and the dashboard.
 * Problem: the product is a joke that must feel real. If each page invented its own farm, the numbers and
 * names would disagree and the illusion would break.
 * What it does: one source of truth for the farm (Ferme Bleuet, Lac-Saint-Jean), its fields, varieties,
 * tasks, pies, buyers and the dogfooding joke. Text is a {fr, en} pair; pick one with `L(text, lang)`.
 * Gotcha: this is demo data, never loaded from a server. Add to it, do not fork it in a page.
 */

export type Lang = 'fr' | 'en';
export interface Text {
  fr: string;
  en: string;
}
/** Picks the text for a language. */
export const L = (t: Text, lang: Lang): string => t[lang];

export const FARM = {
  name: 'Ferme Bleuet',
  product: 'Bleuet',
  town: 'Saint-Félicien, Lac-Saint-Jean',
  founded: 1987,
  hectares: 14.2,
  motto: {
    fr: 'Cultivé avec amour, conçu avec Blue Design.',
    en: 'Grown with love, built with Blue Design.',
  } satisfies Text,
  /** The meta joke in one line: the tool that grows blueberries is built with its own design system. */
  meta: {
    fr: 'Cet outil est fait avec le système qu’il présente. Chaque composant que vous voyez travaille vraiment ici.',
    en: 'This tool is built with the system it presents. Every component you see is doing real work here.',
  } satisfies Text,
} as const;

export interface Variety {
  id: string;
  name: string;
  type: 'highbush' | 'lowbush' | 'half-high' | 'rabbiteye';
  ripens: 'early' | 'mid' | 'late';
  /** Brix, the sugar level of the berry. */
  brix: number;
  /** kg per bush per season. */
  yieldKg: number;
  note: Text;
}

export const VARIETIES: Variety[] = [
  {
    id: 'duke',
    name: 'Duke',
    type: 'highbush',
    ripens: 'early',
    brix: 11,
    yieldKg: 4.5,
    note: {
      fr: 'Fiable, tôt, un peu timide au goût.',
      en: 'Reliable and early, a little shy on flavour.',
    },
  },
  {
    id: 'bluecrop',
    name: 'Bluecrop',
    type: 'highbush',
    ripens: 'mid',
    brix: 12,
    yieldKg: 6,
    note: { fr: 'Le cheval de trait du champ.', en: 'The workhorse of the field.' },
  },
  {
    id: 'liberty',
    name: 'Liberty',
    type: 'highbush',
    ripens: 'late',
    brix: 13,
    yieldKg: 5,
    note: { fr: 'Fermes, parfaites pour la tarte.', en: 'Firm, perfect for pie.' },
  },
  {
    id: 'chandler',
    name: 'Chandler',
    type: 'highbush',
    ripens: 'mid',
    brix: 14,
    yieldKg: 5.5,
    note: { fr: 'Énormes. Les voisins sont jaloux.', en: 'Huge. The neighbours are jealous.' },
  },
  {
    id: 'northland',
    name: 'Northland',
    type: 'half-high',
    ripens: 'early',
    brix: 12,
    yieldKg: 3.5,
    note: { fr: 'Résiste au froid du Lac.', en: 'Shrugs off the lake cold.' },
  },
  {
    id: 'wild',
    name: 'Bleuet sauvage',
    type: 'lowbush',
    ripens: 'late',
    brix: 15,
    yieldKg: 1.2,
    note: { fr: 'Petit, intense, jamais planté.', en: 'Small, intense, never planted.' },
  },
];

export interface Field {
  id: string;
  name: string;
  variety: string;
  hectares: number;
  bushes: number;
  soilPh: number;
  /** Planting year. */
  planted: number;
  /** Position on the 3D and 2D map, in metres from the barn. */
  x: number;
  z: number;
  status: 'dormant' | 'flowering' | 'fruiting' | 'harvesting' | 'resting';
}

export const FIELDS: Field[] = [
  {
    id: 'f1',
    name: 'Champ du Ruisseau',
    variety: 'bluecrop',
    hectares: 3.2,
    bushes: 4800,
    soilPh: 4.8,
    planted: 2011,
    x: -40,
    z: -20,
    status: 'harvesting',
  },
  {
    id: 'f2',
    name: 'Butte à Gilles',
    variety: 'duke',
    hectares: 2.1,
    bushes: 3100,
    soilPh: 4.6,
    planted: 2016,
    x: 10,
    z: -35,
    status: 'harvesting',
  },
  {
    id: 'f3',
    name: 'Rang des Outardes',
    variety: 'liberty',
    hectares: 2.8,
    bushes: 4100,
    soilPh: 5.0,
    planted: 2014,
    x: 45,
    z: -10,
    status: 'fruiting',
  },
  {
    id: 'f4',
    name: 'Le Grand Ouest',
    variety: 'chandler',
    hectares: 3.5,
    bushes: 5200,
    soilPh: 4.7,
    planted: 2019,
    x: -35,
    z: 30,
    status: 'fruiting',
  },
  {
    id: 'f5',
    name: 'Pointe Nord',
    variety: 'northland',
    hectares: 1.4,
    bushes: 2300,
    soilPh: 4.9,
    planted: 2021,
    x: 20,
    z: 35,
    status: 'flowering',
  },
  {
    id: 'f6',
    name: 'La Sauvage',
    variety: 'wild',
    hectares: 1.2,
    bushes: 0,
    soilPh: 4.5,
    planted: 0,
    x: 55,
    z: 30,
    status: 'resting',
  },
];

export type Stage = 'backlog' | 'todo' | 'doing' | 'review' | 'done';
export const STAGES: Stage[] = ['backlog', 'todo', 'doing', 'review', 'done'];

export interface FarmTask {
  id: string;
  title: Text;
  stage: Stage;
  owner: string;
  field?: string;
  /** Days of work. */
  days: number;
  /** ISO date the task starts, used by the Gantt and the calendar. */
  start: string;
  tags: string[];
}

export const CREW = ['Gilles', 'Marie-Ève', 'Noor', 'Wren', 'Biscuit'] as const;

/** The dogfooding joke: we feed the dog our own blueberries, so the product is tested in production. */
export const DOGFOOD = {
  dog: 'Biscuit',
  title: {
    fr: 'Bouffe pour chien : faire goûter le lot 12 à Biscuit',
    en: 'Dog food: let Biscuit taste batch 12',
  } satisfies Text,
  /** One-line card body for the kanban. */
  card: {
    fr: 'On mange notre propre produit (dogfooding, littéralement). Biscuit, 4 ans, golden retriever, responsable assurance qualité. Une seule baie par version, bien sûr.',
    en: 'We eat our own product (dogfooding, literally). Biscuit, 4, golden retriever, head of QA. One berry per release, of course.',
  } satisfies Text,
  /** Longer paragraph for the docs. */
  docs: {
    fr: 'Règle numéro un de ce guide : utilisez votre propre produit. Chez nous, ça veut dire que Biscuit, notre chien, reçoit une baie de chaque lot avant l’expédition. S’il la mange en remuant la queue, le lot part. S’il la recrache, on ouvre un billet. (Les bleuets sont sans danger pour les chiens, en petite quantité. Le dogfooding de logiciel, lui, reste à vos risques.)',
    en: 'Rule number one of this handbook: use your own product. Here that means Biscuit, our dog, gets one berry from every batch before it ships. If he eats it wagging his tail, the batch goes out. If he spits it out, we open a ticket. (Blueberries are safe for dogs in small amounts. Software dogfooding remains at your own risk.)',
  } satisfies Text,
} as const;

const T = (fr: string, en: string): Text => ({ fr, en });

export const TASKS: FarmTask[] = [
  {
    id: 't1',
    title: T('Cueillir le Champ du Ruisseau', 'Pick Champ du Ruisseau'),
    stage: 'doing',
    owner: 'Gilles',
    field: 'f1',
    days: 5,
    start: '2026-07-20',
    tags: ['harvest'],
  },
  {
    id: 't2',
    title: T('Installer les filets contre les étourneaux', 'Hang the starling nets'),
    stage: 'done',
    owner: 'Wren',
    field: 'f2',
    days: 2,
    start: '2026-07-08',
    tags: ['pests'],
  },
  {
    id: 't3',
    title: T('Vérifier le pH du sol, Butte à Gilles', 'Check soil pH, Butte à Gilles'),
    stage: 'review',
    owner: 'Noor',
    field: 'f2',
    days: 1,
    start: '2026-07-18',
    tags: ['soil'],
  },
  {
    id: 't4',
    title: T('Louer 30 ruches d’abeilles', 'Rent 30 bee hives'),
    stage: 'done',
    owner: 'Marie-Ève',
    days: 1,
    start: '2026-05-20',
    tags: ['pollination'],
  },
  {
    id: 't5',
    title: T('Tailler le Grand Ouest', 'Prune Le Grand Ouest'),
    stage: 'backlog',
    owner: 'Gilles',
    field: 'f4',
    days: 8,
    start: '2027-03-15',
    tags: ['pruning'],
  },
  {
    id: 't6',
    title: T('Épandre le paillis d’aiguilles de pin', 'Spread pine-needle mulch'),
    stage: 'todo',
    owner: 'Wren',
    field: 'f3',
    days: 3,
    start: '2026-08-10',
    tags: ['soil'],
  },
  {
    id: 't7',
    title: T(
      'Cuire 200 tartes pour le marché de Saint-Félicien',
      'Bake 200 pies for the Saint-Félicien market',
    ),
    stage: 'doing',
    owner: 'Marie-Ève',
    days: 4,
    start: '2026-07-24',
    tags: ['pies'],
  },
  {
    id: 't8',
    title: T('Répondre à l’acheteur de la coop', 'Reply to the co-op buyer'),
    stage: 'todo',
    owner: 'Marie-Ève',
    days: 1,
    start: '2026-07-22',
    tags: ['sales'],
  },
  {
    id: 't9',
    title: T(DOGFOOD.title.fr, DOGFOOD.title.en),
    stage: 'review',
    owner: 'Biscuit',
    field: 'f1',
    days: 1,
    start: '2026-07-21',
    tags: ['qa', 'dogfooding'],
  },
  {
    id: 't10',
    title: T('Irriguer la Pointe Nord (floraison)', 'Irrigate Pointe Nord (flowering)'),
    stage: 'doing',
    owner: 'Noor',
    field: 'f5',
    days: 2,
    start: '2026-07-19',
    tags: ['water'],
  },
  {
    id: 't11',
    title: T('Réparer la déchiqueteuse à branches', 'Fix the brush chipper'),
    stage: 'backlog',
    owner: 'Gilles',
    days: 2,
    start: '2026-09-01',
    tags: ['equipment'],
  },
];

export interface PieRecipe {
  id: string;
  name: Text;
  /** Berries per pie, in grams. */
  berriesG: number;
  /** Bake time in minutes and oven temperature in degrees Celsius. */
  minutes: number;
  tempC: number;
  /** Cost to make one pie and its shelf price, in Canadian dollars. */
  costCad: number;
  priceCad: number;
  /** Pies baked this season. */
  baked: number;
  rating: number;
}

export const PIES: PieRecipe[] = [
  {
    id: 'classic',
    name: T('Tarte classique aux bleuets', 'Classic blueberry pie'),
    berriesG: 650,
    minutes: 55,
    tempC: 205,
    costCad: 6.8,
    priceCad: 22,
    baked: 612,
    rating: 4.8,
  },
  {
    id: 'lattice',
    name: T('Tarte à croisillons', 'Lattice-top pie'),
    berriesG: 600,
    minutes: 60,
    tempC: 200,
    costCad: 7.4,
    priceCad: 24,
    baked: 388,
    rating: 4.9,
  },
  {
    id: 'crumble',
    name: T('Tarte crumble à l’avoine', 'Oat crumble pie'),
    berriesG: 550,
    minutes: 50,
    tempC: 190,
    costCad: 6.1,
    priceCad: 21,
    baked: 301,
    rating: 4.6,
  },
  {
    id: 'lemon',
    name: T('Bleuet et citron', 'Blueberry lemon'),
    berriesG: 500,
    minutes: 45,
    tempC: 190,
    costCad: 6.5,
    priceCad: 23,
    baked: 174,
    rating: 4.7,
  },
  {
    id: 'maple',
    name: T('Bleuet et sirop d’érable', 'Blueberry maple'),
    berriesG: 600,
    minutes: 55,
    tempC: 195,
    costCad: 8.2,
    priceCad: 26,
    baked: 143,
    rating: 4.9,
  },
  {
    id: 'hand',
    name: T('Chausson de poche', 'Hand pie'),
    berriesG: 120,
    minutes: 25,
    tempC: 210,
    costCad: 1.6,
    priceCad: 5,
    baked: 940,
    rating: 4.4,
  },
];

export interface Buyer {
  id: string;
  name: string;
  kind: 'co-op' | 'market' | 'restaurant' | 'jam maker';
  kgPerWeek: number;
  email: string;
}

export const BUYERS: Buyer[] = [
  {
    id: 'b1',
    name: 'Coopérative du Lac',
    kind: 'co-op',
    kgPerWeek: 900,
    email: 'achats@coop-du-lac.example',
  },
  {
    id: 'b2',
    name: 'Marché de Saint-Félicien',
    kind: 'market',
    kgPerWeek: 220,
    email: 'marche@saint-felicien.example',
  },
  {
    id: 'b3',
    name: 'Auberge du Fjord',
    kind: 'restaurant',
    kgPerWeek: 45,
    email: 'cuisine@auberge-fjord.example',
  },
  {
    id: 'b4',
    name: 'Confitures Marguerite',
    kind: 'jam maker',
    kgPerWeek: 300,
    email: 'marguerite@confitures.example',
  },
];

export const PESTS = [
  {
    id: 'spotted-wing',
    name: T('Drosophile à ailes tachetées', 'Spotted wing drosophila'),
    severity: 'high',
  },
  { id: 'mummy-berry', name: T('Moniliose', 'Mummy berry'), severity: 'medium' },
  { id: 'starlings', name: T('Étourneaux', 'Starlings'), severity: 'medium' },
  { id: 'maggot', name: T('Mouche du bleuet', 'Blueberry maggot'), severity: 'low' },
] as const;

/** Deterministic daily numbers (no Math.random) so screenshots and tests never change. */
export function series(seed: number, n: number, base: number, spread: number): number[] {
  let s = seed;
  const next = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  return Array.from(
    { length: n },
    (_, i) =>
      Math.round((base + Math.sin(i / 3) * spread * 0.6 + (next() - 0.5) * spread) * 100) / 100,
  );
}
