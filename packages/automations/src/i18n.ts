/**
 * i18n.ts: the Automations UI text, in Québec French and English, keyed Area.Section.Item.
 * Gotcha: every key exists in both languages; t() falls back to the key itself so a miss is visible.
 */
export type AutoLang = 'fr' | 'en';

const MESSAGES: Record<string, { fr: string; en: string }> = {
  'Automations.Page.Title': { fr: 'Automatisations', en: 'Automations' },
  'Automations.Page.Intro': {
    fr: 'Les corvées de la ferme qui roulent seules : arroser, alerter du gel, avertir quand les baies sont mûres. Selon un horaire ou un changement de données.',
    en: 'The farm chores that run themselves: water, warn of frost, say when the berries are ripe. On a schedule or when data changes.',
  },
  'Automations.Rules.Empty': {
    fr: 'Aucune règle pour l’instant. Créez la première pour l’exécuter selon un horaire.',
    en: 'No rules yet. Create your first one to run it on a schedule.',
  },
  'Automations.Rule.New': { fr: 'Nouvelle règle', en: 'New rule' },
  'Automations.Rule.Name': { fr: 'Nom', en: 'Name' },
  'Automations.Rule.Enabled': { fr: 'Activée', en: 'Enabled' },
  'Automations.Rule.Delete': { fr: 'Supprimer', en: 'Delete' },
  'Automations.Rule.Edit': { fr: 'Modifier', en: 'Edit' },
  'Automations.Rule.EditTitle': { fr: 'Modifier la règle', en: 'Edit rule' },
  'Automations.Rule.Deleted': { fr: 'Règle supprimée', en: 'Rule deleted' },
  'Automations.Rule.Undo': { fr: 'Annuler', en: 'Undo' },
  'Automations.Rule.Save': { fr: 'Enregistrer', en: 'Save' },
  'Automations.Rule.Cancel': { fr: 'Annuler', en: 'Cancel' },
  'Automations.Rule.Test': { fr: 'Essai', en: 'Test run' },
  'Automations.Trigger.Kind': { fr: 'Déclencheur', en: 'Trigger' },
  'Automations.Trigger.Schedule': { fr: 'Horaire', en: 'On a schedule' },
  'Automations.Trigger.Data': { fr: 'Changement de données', en: 'On a data change' },
  'Automations.Trigger.Mode': { fr: 'Mode', en: 'Mode' },
  'Automations.Trigger.Interval': { fr: 'Toutes les N minutes', en: 'Every N minutes' },
  'Automations.Trigger.Daily': { fr: 'Chaque jour à', en: 'Daily at' },
  'Automations.Trigger.Minutes': { fr: 'Minutes', en: 'Minutes' },
  'Automations.Trigger.Time': { fr: 'Heure (HH:MM)', en: 'Time (HH:MM)' },
  'Automations.Trigger.Key': { fr: 'Clé de stockage', en: 'Storage key' },
  'Automations.Trigger.Prefix': { fr: 'Préfixe de clé', en: 'Key prefix' },
  'Automations.Action.Kind': { fr: 'Action', en: 'Action' },
  'Automations.Action.Command': { fr: 'Lancer une commande', en: 'Run a command' },
  'Automations.Action.Notify': { fr: 'Notifier', en: 'Notify' },
  'Automations.Action.CommandId': { fr: 'Identifiant de commande', en: 'Command id' },
  'Automations.Action.Title': { fr: 'Titre', en: 'Title' },
  'Automations.Action.Body': { fr: 'Message', en: 'Message' },
  'Automations.Log.Title': { fr: 'Journal', en: 'Run log' },
  'Automations.Log.Empty': { fr: 'Aucune exécution.', en: 'No runs yet.' },
  'Automations.Log.Ok': { fr: 'Réussi', en: 'OK' },
  'Automations.Log.Error': { fr: 'Erreur', en: 'Error' },
  'Automations.Tab.Rules': { fr: 'Règles', en: 'Rules' },
  'Automations.Active.Label': { fr: 'actives', en: 'active' },
  'Automations.Templates.Title': { fr: 'Modèles', en: 'Templates' },
  'Automations.Template.Morning': {
    fr: 'Chaque matin, m’envoyer une notification',
    en: 'Every morning, send me a notification',
  },
  'Automations.Template.Morning.Notify': { fr: 'Bonjour !', en: 'Good morning!' },
  'Automations.Template.Break': {
    fr: 'Toutes les 30 minutes, me rappeler de faire une pause',
    en: 'Every 30 minutes, remind me to take a break',
  },
  'Automations.Template.Break.Notify': { fr: 'Faites une pause', en: 'Take a break' },
  'Automations.Template.Data': {
    fr: 'Quand une donnée change, me prévenir',
    en: 'When saved data changes, notify me',
  },
  'Automations.Template.Data.Notify': { fr: 'Une donnée a changé', en: 'Saved data changed' },
  'Automations.Template.Command': {
    fr: 'Chaque jour, lancer une commande',
    en: 'Every day, run a command',
  },
  'Automations.Rule.LastRun': { fr: 'Dernière exécution', en: 'Last run' },
  'Automations.Rule.NeverRun': { fr: 'Jamais exécutée', en: 'Never ran' },
  'Automations.Error.Invalid': { fr: 'Règle invalide', en: 'Invalid rule' },
};

export function t(key: string, lang: AutoLang): string {
  const m = MESSAGES[key];
  return m ? m[lang] : key;
}

export const automationKeys = Object.keys(MESSAGES);
