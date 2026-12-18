/**
 * journalText.ts: the seed entry of the field journal, in both languages.
 *
 * Where it lives: apps/site/src/demo, read by FieldJournal. The Documents component stores plain HTML with a
 * short tag whitelist (h1 to h3, p, ul, li, strong, em), so the entry uses only those.
 * The dogfooding paragraph comes from DOGFOOD in farm/domain.ts so the joke has one source.
 */
import { DOGFOOD, FIELDS, type Lang } from '../farm/domain';

export interface JournalSeed {
  title: string;
  html: string;
}

const field = (id: string) => FIELDS.find((f) => f.id === id)?.name ?? id;

export function journalSeed(lang: Lang): JournalSeed {
  if (lang === 'fr') {
    return {
      title: 'Journal de champ, saison 2026',
      html: [
        `<h2>24 juillet, ${field('f1')}</h2>`,
        '<p>Les Bluecrop sont à pleine maturité, <strong>12 °Brix</strong>. Gilles a cueilli 640 kg avant le dîner. Les filets tiennent: les étourneaux ont perdu la bataille.</p>',
        '<h3>Sol et eau</h3>',
        `<ul><li>pH du sol à 4,8 à la ${field('f2')}, parfait.</li><li>Irrigation de la ${field('f5')} en cours, floraison tardive.</li></ul>`,
        '<h3>Cuisine</h3>',
        `<p>Le lot 12 a été goûté par ${DOGFOOD.dog} à 10 h 15: baie avalée sans hésiter, queue en métronome. <em>Le lot part au marché.</em></p>`,
        '<h3>À faire demain</h3>',
        '<ul><li>Cueillir la Butte à Gilles avant la chaleur.</li><li>Refaire les deux fournées au fond détrempé.</li><li>Répondre à la coop.</li></ul>',
      ].join(''),
    };
  }
  return {
    title: 'Field journal, 2026 season',
    html: [
      `<h2>July 24, ${field('f1')}</h2>`,
      '<p>The Bluecrop are fully ripe, <strong>12 °Brix</strong>. Gilles picked 640 kg before lunch. The nets hold: the starlings lost the battle.</p>',
      '<h3>Soil and water</h3>',
      `<ul><li>Soil pH at 4.8 in ${field('f2')}, perfect.</li><li>Irrigating ${field('f5')}, late flowering.</li></ul>`,
      '<h3>Kitchen</h3>',
      `<p>Batch 12 was tasted by ${DOGFOOD.dog} at 10:15: berry swallowed without a pause, tail like a metronome. <em>The batch ships to the market.</em></p>`,
      '<h3>To do tomorrow</h3>',
      '<ul><li>Pick Butte à Gilles before the heat.</li><li>Re-bake the two soggy-bottom batches.</li><li>Reply to the co-op.</li></ul>',
    ].join(''),
  };
}
