/**
 * leafScan.ts: the verdict of the leaf scanner, a disease check on a photographed blueberry leaf.
 *
 * Where it lives: apps/site/src/demo. CameraDemo.tsx shows the result card from this.
 * Problem: the demo has no vision model, but the page must feel like a real tool without lying about it.
 * What it does: diagnose(n) returns the n-th scan of the day: it walks through every pest in PESTS and a
 * healthy leaf, with a steady confidence between 71 and 96 percent. The same scan number always gives the same
 * result, so screenshots and tests never change. Every result is an estimate: the card says so.
 * Gotcha: advice lives here, keyed by pest id, so the card never invents text for a pest it does not know.
 */
import { PESTS, type Text } from '../farm/domain';

export type PestId = (typeof PESTS)[number]['id'];
export type Severity = 'none' | 'low' | 'medium' | 'high';

export interface ScanResult {
  scan: number;
  /** null when the leaf looks healthy. */
  pestId: PestId | null;
  severity: Severity;
  /** Percent, 71 to 96: how sure the scanner is. Never 100. */
  confidence: number;
}

/** What to do next, per pest. Short and practical, like a crew note. */
export const ADVICE: Record<PestId | 'healthy', Text> = {
  'spotted-wing': {
    fr: 'Posez des pièges à appât et cueillez plus souvent, tous les 3 jours.',
    en: 'Hang bait traps and pick more often, every 3 days.',
  },
  'mummy-berry': {
    fr: 'Ramassez les baies momifiées au sol et paillez frais au printemps.',
    en: 'Clear mummified berries from the ground and re-mulch in spring.',
  },
  starlings: {
    fr: 'Vérifiez les filets du rang et ajoutez un effaroucheur sonore.',
    en: 'Check the row nets and add a sound scarer.',
  },
  maggot: {
    fr: 'Surveillez les piqûres sur les baies, traitez seulement au seuil.',
    en: 'Watch for stings on the berries and treat only at the threshold.',
  },
  healthy: {
    fr: 'Rien à signaler. Photographiez une autre feuille du même rang.',
    en: 'Nothing to report. Photograph another leaf from the same row.',
  },
};

/** Maps a scan number to a stable pseudo-random confidence without Math.random. */
function confidenceFor(scan: number): number {
  const mixed = (scan * 2654435761) % 4294967296;
  return 71 + Math.floor((mixed / 4294967296) * 26);
}

/** The result of the n-th scan (1 based): each pest in turn, then a healthy leaf, then around again. */
export function diagnose(scan: number): ScanResult {
  const cycle = PESTS.length + 1;
  const slot = (((scan - 1) % cycle) + cycle) % cycle;
  const pest = PESTS[slot];
  return {
    scan,
    pestId: pest ? pest.id : null,
    severity: pest ? pest.severity : 'none',
    confidence: confidenceFor(scan),
  };
}
