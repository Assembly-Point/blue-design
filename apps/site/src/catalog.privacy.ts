/**
 * catalog.privacy.ts: the text of the /privacy page, in French (the source) and English.
 *
 * Every sentence describes what the code does today. When one of these files changes, change the text too:
 * packages/commands/src/searchTracking.ts and assemblypoint.ca/js/analytics.js (visits and searches),
 * worker/src/routes/system/auth.ts and lib/system/sessions.ts (sign-in, 30 days), roadmap.ts (vote cookie, 400 days),
 * worker/src/lib/system/account-erase.ts (what deleting the account removes), routes/ai.ts and routes/shares.ts.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const privacyMessages = registerCatalog(
  'site.privacy',
  defineMessages(
    {
      'Site.Privacy.Title': 'Confidentialité',
      'Site.Privacy.Description':
        'Ce que Blue Design garde, ce qu’il envoie ailleurs et comment l’arrêter.',
      'Site.Privacy.Analytics.Title': 'Visites et recherches',
      'Site.Privacy.Analytics.Visits':
        'Google Analytics compte les visites. Google reçoit les pages vues, le type d’appareil et de navigateur, et la région approximative. Il dépose des témoins dont le nom commence par « _ga ».',
      'Site.Privacy.Analytics.Searches':
        'Les mots tapés dans les champs de recherche lui sont aussi envoyés. Un texte qui contient un @ ou au moins sept chiffres n’est jamais envoyé, mais un nom le serait.',
      'Site.Privacy.Analytics.Ads':
        'Les signaux Google et la personnalisation des publicités sont désactivés.',
      'Site.Privacy.Analytics.Stop':
        'Pour tout arrêter, activez « Ne pas me pister » (Do Not Track) ou Global Privacy Control dans votre navigateur : rien n’est alors chargé de Google Analytics.',
      'Site.Privacy.Device.Title': 'Sur votre appareil',
      'Site.Privacy.Device.Settings':
        'Vos réglages (thème, langue, sons, raccourcis), les données des démos et les projets de l’éditeur sont enregistrés dans votre navigateur. Effacer les données du site les supprime.',
      'Site.Privacy.Account.Title': 'Compte Google',
      'Site.Privacy.Account.Kept':
        'La connexion est facultative. Si vous vous connectez, nous gardons votre nom, votre courriel, votre photo, vos raccourcis clavier et la liste de vos appareils connectés. Une session dure 30 jours.',
      'Site.Privacy.Account.Delete':
        'Supprimer le compte efface votre profil et vos sessions. Vos raccourcis enregistrés et vos votes restent sur le serveur.',
      'Site.Privacy.Account.Action': 'Ouvrir Sécurité',
      'Site.Privacy.Content.Title': 'Votes et vues partagées',
      'Site.Privacy.Content.Votes':
        'Sans compte, la feuille de route dépose un témoin au numéro aléatoire, gardé 400 jours, pour compter un seul vote par navigateur.',
      'Site.Privacy.Content.Shares':
        'Une vue partagée est enregistrée sur le serveur, et toute personne qui a le lien peut la lire. Vous pouvez la retirer à partir du navigateur qui l’a créée.',
      'Site.Privacy.Others.Title': 'Autres services',
      'Site.Privacy.Others.Cloudflare':
        'Cloudflare héberge le site et traite votre adresse IP pour l’afficher et le protéger.',
      'Site.Privacy.Others.Anthropic':
        'Une question posée à l’assistant de la palette de commandes est envoyée à Anthropic, avec la liste des commandes du site.',
    },
    {
      'Site.Privacy.Title': 'Privacy',
      'Site.Privacy.Description':
        'What Blue Design keeps, what it sends elsewhere and how to stop it.',
      'Site.Privacy.Analytics.Title': 'Visits and searches',
      'Site.Privacy.Analytics.Visits':
        'Google Analytics counts visits. Google receives the pages viewed, the type of device and browser, and the approximate region. It sets cookies whose names start with “_ga”.',
      'Site.Privacy.Analytics.Searches':
        'Words typed in search boxes are sent to it too. Text that contains an @ or at least seven digits is never sent, but a name would be.',
      'Site.Privacy.Analytics.Ads': 'Google signals and ad personalization are turned off.',
      'Site.Privacy.Analytics.Stop':
        'To stop all of it, turn on Do Not Track or Global Privacy Control in your browser: nothing from Google Analytics is loaded then.',
      'Site.Privacy.Device.Title': 'On your device',
      'Site.Privacy.Device.Settings':
        'Your settings (theme, language, sounds, shortcuts), the demo data and the builder projects are saved in your browser. Clearing the site data removes them.',
      'Site.Privacy.Account.Title': 'Google account',
      'Site.Privacy.Account.Kept':
        'Signing in is optional. If you sign in, we keep your name, your email, your picture, your keyboard shortcuts and the list of your signed-in devices. A session lasts 30 days.',
      'Site.Privacy.Account.Delete':
        'Deleting the account erases your profile and your sessions. Your saved shortcuts and your votes stay on the server.',
      'Site.Privacy.Account.Action': 'Open Security',
      'Site.Privacy.Content.Title': 'Votes and shared views',
      'Site.Privacy.Content.Votes':
        'Without an account, the roadmap sets a cookie with a random number, kept for 400 days, to count one vote per browser.',
      'Site.Privacy.Content.Shares':
        'A shared view is saved on the server, and anyone with the link can read it. You can remove it from the browser that created it.',
      'Site.Privacy.Others.Title': 'Other services',
      'Site.Privacy.Others.Cloudflare':
        'Cloudflare hosts the site and processes your IP address to show and protect it.',
      'Site.Privacy.Others.Anthropic':
        'A question asked to the command palette assistant is sent to Anthropic, with the list of the site’s commands.',
    },
  ),
);

export const { useT: usePrivacyT } = createI18n(privacyMessages);
