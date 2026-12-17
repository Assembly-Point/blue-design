import { defineNested } from '@apds/i18n/core';
/**
 * status.ts: chooses the one sentence the save status line shows, from the state of every place
 *
 * Context: the person must always know whether their work is safe, without reading a log. The app has
 * several places to save to, each with its own state, so this file ranks them into one honest sentence.
 * The ranking is: failed first, then needs access, then error, then saving, then the most durable place
 * that has saved. A "dirty" page never reads as unsaved, because it falls through to the best known place.
 * What it implements: saveLabel(browser, targets) returns a SaveLabel (a key for the sentence, the place
 * it is about, and a tone: ok, warn, bad or busy). The sentence text itself comes from SaveUI.
 * Gotcha: DURABILITY orders the places drive, then cloud, then local, so the most lasting copy is named.
 */
import type { BrowserState, TargetKind, TargetStatus } from './types';

export type SaveTargets = Partial<Record<TargetKind, TargetStatus>>;
export const NO_TARGETS: SaveTargets = {};

export type SaveLabelKey =
  | 'failed'
  | 'needsAccess'
  | 'error'
  | 'saving'
  | 'savedDrive'
  | 'savedCloud'
  | 'savedLocal'
  | 'savedBrowser'
  | 'dirty';

export interface SaveLabel {
  key: SaveLabelKey;
  /** Target the sentence is about, when any. */
  kind?: TargetKind;
  tone: 'ok' | 'warn' | 'bad' | 'busy';
}

const DURABILITY: TargetKind[] = ['drive', 'cloud', 'local'];

/**
 * One ranked sentence: failed > needs access > error > saving > most durable saved target.
 * `dirty` never reads as "unsaved": it falls through to the best known place.
 */
export function saveLabel(browser: BrowserState, targets: SaveTargets = NO_TARGETS): SaveLabel {
  if (browser === 'failed') return { key: 'failed', tone: 'bad' };
  const entries = DURABILITY.flatMap((k) => (targets[k] ? [[k, targets[k]] as const] : []));
  const needs = entries.find(([, s]) => s.state === 'needs-access');
  if (needs) return { key: 'needsAccess', kind: needs[0], tone: 'warn' };
  const err = entries.find(([, s]) => s.state === 'error');
  if (err) return { key: 'error', kind: err[0], tone: 'bad' };
  if (browser === 'saving' || entries.some(([, s]) => s.state === 'saving')) {
    return { key: 'saving', tone: 'busy' };
  }
  const saved = entries.find(([, s]) => s.state === 'saved');
  if (saved) {
    const key =
      saved[0] === 'drive' ? 'savedDrive' : saved[0] === 'cloud' ? 'savedCloud' : 'savedLocal';
    return { key, kind: saved[0], tone: 'ok' };
  }
  return { key: browser === 'dirty' ? 'dirty' : 'savedBrowser', tone: 'ok' };
}

export const saveMessages = defineNested('systems.save', {
  fr: {
    failed: 'Échec de la sauvegarde',
    needsAccess: 'Accès requis',
    error: 'Erreur de sauvegarde',
    saving: 'Sauvegarde en cours…',
    savedDrive: 'Sauvegardé dans Drive',
    savedCloud: 'Sauvegardé dans le nuage',
    savedLocal: 'Sauvegardé sur cet appareil',
    savedBrowser: 'Sauvegardé dans le navigateur',
    dirty: 'Sauvegardé dans le navigateur',
    backup: 'Sauvegardes',
    history: 'Historique',
    restore: 'Restaurer',
    backupNow: 'Sauvegarder maintenant',
    exportJson: 'Exporter en JSON',
    connect: 'Connecter',
    never: 'Jamais',
    empty: 'Aucune version pour le moment',
    local: 'Cet appareil',
    cloud: 'Nuage',
    drive: 'Google Drive',
    off: 'Désactivé',
  },
  en: {
    failed: 'Save failed',
    needsAccess: 'Access needed',
    error: 'Save error',
    saving: 'Saving…',
    savedDrive: 'Saved to Drive',
    savedCloud: 'Saved to the cloud',
    savedLocal: 'Saved on this device',
    savedBrowser: 'Saved in browser',
    dirty: 'Saved in browser',
    backup: 'Backups',
    history: 'History',
    restore: 'Restore',
    backupNow: 'Back up now',
    exportJson: 'Export as JSON',
    connect: 'Connect',
    never: 'Never',
    empty: 'No versions yet',
    local: 'This device',
    cloud: 'Cloud',
    drive: 'Google Drive',
    off: 'Off',
  },
});
