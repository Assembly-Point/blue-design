/**
 * seasons.ts: the holiday calendar that lets an app dress its logo and favicon for the season.
 *
 * Where it lives: packages/meta, next to the icons. Ported from Chess (src/ui/seasons.ts), where the knight
 * wears a holiday look in the tab, on the home screen and in the splash.
 *
 * What it gives you: seasonOn(date) names the holiday that applies on a local date (or null),
 * currentSeason() adds the ?season= override used to preview a look, and msUntilTomorrow(now)
 * tells a page left open overnight when to check again.
 *
 * Worth knowing: pure date maths, no DOM, so it also runs in node for the icon scripts. Earlier rows win
 * where two ranges overlap. The Fête nationale du Québec (June 24) is added to the Chess list.
 */

export type SeasonId =
  'newyear' | 'valentine' | 'stpatrick' | 'easter' | 'fetenationale' | 'halloween' | 'christmas';

export interface Season {
  id: SeasonId;
  name: { fr: string; en: string };
}

export const SEASONS: readonly Season[] = [
  { id: 'newyear', name: { fr: 'Jour de l’An', en: 'New Year' } },
  { id: 'valentine', name: { fr: 'Saint-Valentin', en: 'Valentine’s Day' } },
  { id: 'stpatrick', name: { fr: 'Saint-Patrick', en: 'St. Patrick’s Day' } },
  { id: 'easter', name: { fr: 'Pâques', en: 'Easter' } },
  { id: 'fetenationale', name: { fr: 'Fête nationale', en: 'Quebec’s National Holiday' } },
  { id: 'halloween', name: { fr: 'Halloween', en: 'Halloween' } },
  { id: 'christmas', name: { fr: 'Noël', en: 'Christmas' } },
];

function seasonById(id: SeasonId): Season {
  const season = SEASONS.find((candidate) => candidate.id === id);
  if (!season) throw new Error(`unknown season ${id}`);
  return season;
}

/**
 * Easter Sunday in the Gregorian calendar, as a local date at midnight.
 * Anonymous Gregorian algorithm (Meeus, Jones and Butcher): it finds the first Sunday after the
 * ecclesiastical full moon on or after March 21, using only integer arithmetic.
 */
export function easterSunday(year: number): Date {
  const goldenNumber = year % 19;
  const century = Math.floor(year / 100);
  const yearOfCentury = year % 100;
  const leapCenturies = Math.floor(century / 4);
  const centuryRemainder = century % 4;
  const lunarCorrection = Math.floor((century + 8) / 25);
  const solarCorrection = Math.floor((century - lunarCorrection + 1) / 3);
  const epact = (19 * goldenNumber + century - leapCenturies - solarCorrection + 15) % 30;
  const leapYears = Math.floor(yearOfCentury / 4);
  const yearRemainder = yearOfCentury % 4;
  const weekdayOffset = (32 + 2 * centuryRemainder + 2 * leapYears - epact - yearRemainder) % 7;
  const marchCorrection = Math.floor((goldenNumber + 11 * epact + 22 * weekdayOffset) / 451);
  const monthAndDay = epact + weekdayOffset - 7 * marchCorrection + 114;
  const month = Math.floor(monthAndDay / 31);
  const day = (monthAndDay % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Month and day packed as MMDD (December 25 is 1225), so ranges compare as plain numbers. */
const monthDay = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

/** Whether MMDD `value` is within [from, to]; a range with from > to wraps over New Year. */
function withinRange(value: number, from: number, to: number): boolean {
  return from <= to ? value >= from && value <= to : value >= from || value <= to;
}

/** Whole days since 1970 in local calendar terms, so daylight saving never shifts a difference. */
const dayNumber = (date: Date) =>
  Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);

/** The holiday whose look applies on `date` (local time), or null for the everyday look. */
export function seasonOn(date: Date): Season | null {
  const value = monthDay(date);
  if (withinRange(value, 1227, 102)) return seasonById('newyear');
  if (withinRange(value, 207, 214)) return seasonById('valentine');
  if (withinRange(value, 310, 317)) return seasonById('stpatrick');
  const daysSinceEaster = dayNumber(date) - dayNumber(easterSunday(date.getFullYear()));
  // The week before Easter Sunday, plus Easter Monday.
  if (daysSinceEaster >= -7 && daysSinceEaster <= 1) return seasonById('easter');
  if (withinRange(value, 618, 624)) return seasonById('fetenationale');
  if (withinRange(value, 1015, 1101)) return seasonById('halloween');
  if (withinRange(value, 1201, 1226)) return seasonById('christmas');
  return null;
}

/**
 * `?season=halloween` previews a holiday look and `?season=none` forces the everyday one.
 * undefined means the URL sets no override.
 */
export function seasonOverride(search: string): Season | null | undefined {
  const value = new URLSearchParams(search).get('season');
  if (value === null) return undefined;
  if (value === 'none') return null;
  return SEASONS.find((season) => season.id === value) ?? undefined;
}

/** The season right now, with the URL override applied. */
export function currentSeason(
  now: Date = new Date(),
  search: string = typeof location === 'undefined' ? '' : location.search,
): Season | null {
  const forced = seasonOverride(search);
  return forced === undefined ? seasonOn(now) : forced;
}

/** Milliseconds until one second after the next local midnight, when the season may change. */
export function msUntilTomorrow(now: Date): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tomorrow.getTime() - now.getTime() + 1000;
}
