import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';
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

export const saveMessages = registerCatalog(
  'systems.save',
  defineMessages(
    {
      'Save.Status.Failed': 'Échec de la sauvegarde',
      'Save.Status.NeedsAccess': 'Accès requis',
      'Save.Status.Error': 'Erreur de sauvegarde',
      'Save.Status.Saving': 'Sauvegarde en cours…',
      'Save.Status.SavedDrive': 'Sauvegardé dans Drive',
      'Save.Status.SavedCloud': 'Sauvegardé dans le nuage',
      'Save.Status.SavedLocal': 'Sauvegardé sur cet appareil',
      'Save.Status.SavedBrowser': 'Sauvegardé dans le navigateur',
      'Save.Status.Dirty': 'Sauvegardé dans le navigateur',
      'Save.Backup.Title': 'Sauvegardes',
      'Save.Backup.Now.Action': 'Sauvegarder maintenant',
      'Save.Export.Action': 'Exporter en JSON',
      'Save.Connect.Action': 'Connecter',
      'Save.History.Title': 'Historique',
      'Save.History.Empty': 'Aucune version pour le moment',
      'Save.History.Restore.Label': 'Restaurer',
      'Save.History.Source.Local': 'cet appareil',
      'Save.History.Source.Server': 'serveur',
      'Save.Drive.Connect.Action': 'Connecter Google Drive',
      'Save.Drive.NotConfigured': 'Non configuré : VITE_GOOGLE_CLIENT_ID manque dans le build.',
      'Save.Drive.Save.Action': 'Enregistrer dans Drive',
      'Save.Drive.Open.Action': 'Ouvrir depuis Drive',
      'Save.Drive.Open.Title': 'Fichiers Drive',
      'Save.Drive.Open.Empty': 'Aucun fichier Drive pour le moment',
      'Save.Drive.Open.Invalid': 'Ce fichier n’est pas une sauvegarde valide',
      'Save.Drive.Open.Loaded': 'Liste chargée depuis Drive',
      'Save.Drive.Undo.Label': 'Annuler',
      'Save.Drive.Close.Label': 'Fermer',
      'Save.Drive.List.Error': 'Impossible de lire Drive',
      'Save.Target.Local.Label': 'Cet appareil',
      'Save.Target.Cloud.Label': 'Nuage',
      'Save.Target.Drive.Label': 'Google Drive',
      'Save.Target.Never.State': 'Jamais',
      'Save.Target.Off.State': 'Désactivé',
    },
    {
      'Save.Status.Failed': 'Save failed',
      'Save.Status.NeedsAccess': 'Access needed',
      'Save.Status.Error': 'Save error',
      'Save.Status.Saving': 'Saving…',
      'Save.Status.SavedDrive': 'Saved to Drive',
      'Save.Status.SavedCloud': 'Saved to the cloud',
      'Save.Status.SavedLocal': 'Saved on this device',
      'Save.Status.SavedBrowser': 'Saved in browser',
      'Save.Status.Dirty': 'Saved in browser',
      'Save.Backup.Title': 'Backups',
      'Save.Backup.Now.Action': 'Back up now',
      'Save.Export.Action': 'Export as JSON',
      'Save.Connect.Action': 'Connect',
      'Save.History.Title': 'History',
      'Save.History.Empty': 'No versions yet',
      'Save.History.Restore.Label': 'Restore',
      'Save.History.Source.Local': 'this device',
      'Save.History.Source.Server': 'server',
      'Save.Drive.Connect.Action': 'Connect Google Drive',
      'Save.Drive.NotConfigured':
        'Not configured: VITE_GOOGLE_CLIENT_ID is missing from the build.',
      'Save.Drive.Save.Action': 'Save to Drive',
      'Save.Drive.Open.Action': 'Open from Drive',
      'Save.Drive.Open.Title': 'Drive files',
      'Save.Drive.Open.Empty': 'No Drive files yet',
      'Save.Drive.Open.Invalid': 'This file is not a valid save',
      'Save.Drive.Open.Loaded': 'List loaded from Drive',
      'Save.Drive.Undo.Label': 'Undo',
      'Save.Drive.Close.Label': 'Close',
      'Save.Drive.List.Error': 'Could not read Drive',
      'Save.Target.Local.Label': 'This device',
      'Save.Target.Cloud.Label': 'Cloud',
      'Save.Target.Drive.Label': 'Google Drive',
      'Save.Target.Never.State': 'Never',
      'Save.Target.Off.State': 'Off',
    },
  ),
);

export type SaveMsgKey = keyof typeof saveMessages.fr;

export const { useT } = createI18n(saveMessages);

/** The catalog key of the sentence for each label state. */
export const SAVE_LABEL_KEY: Record<SaveLabelKey, SaveMsgKey> = {
  failed: 'Save.Status.Failed',
  needsAccess: 'Save.Status.NeedsAccess',
  error: 'Save.Status.Error',
  saving: 'Save.Status.Saving',
  savedDrive: 'Save.Status.SavedDrive',
  savedCloud: 'Save.Status.SavedCloud',
  savedLocal: 'Save.Status.SavedLocal',
  savedBrowser: 'Save.Status.SavedBrowser',
  dirty: 'Save.Status.Dirty',
};
