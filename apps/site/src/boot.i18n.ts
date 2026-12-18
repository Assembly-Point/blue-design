/**
 * boot.i18n.ts: the strings of the start-up splash. French is the source.
 *
 * Where it lives: apps/site/src. Used by main.tsx, which runs before the I18nProvider exists, so it
 * translates with detectBrowserLocale() instead of a hook.
 * Gotcha: keep both languages on the same keys, and keep this file tiny: it is in the first bundle.
 */
import { defineMessages, registerCatalog } from '@apds/i18n';

export const bootMessages = registerCatalog(
  'site-boot',
  defineMessages(
    {
      'Site.Boot.Status': 'Ouverture du wiki…',
      'Site.Boot.Failed.Status': 'Le wiki n’a pas pu démarrer.',
      'Site.Boot.Code.Step': 'Chargement de l’application',
      'Site.Boot.Page.Step': 'Ouverture de la page',
      'Site.Boot.Slow.Text': 'Le démarrage prend plus de temps que d’habitude.',
      'Site.Boot.Reload.Action': 'Recharger',
    },
    {
      'Site.Boot.Status': 'Opening the wiki…',
      'Site.Boot.Failed.Status': 'The wiki could not start.',
      'Site.Boot.Code.Step': 'Loading the app',
      'Site.Boot.Page.Step': 'Opening the page',
      'Site.Boot.Slow.Text': 'Starting is taking longer than usual.',
      'Site.Boot.Reload.Action': 'Reload',
    },
  ),
);
