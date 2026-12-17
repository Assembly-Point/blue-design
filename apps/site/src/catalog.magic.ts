import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';

/** The /magic wiki page: effect names, controls and short captions. French is the source. */
export const magicMessages = registerCatalog(
  'site.magic',
  defineMessages(
    {
      'Site.Magic.Description':
        'Là où vont nos interfaces : propres, minimales, nacrées, avec un petit éclat. Tout ici est en direct.',
      'Site.Magic.Ripple.Title': 'Ondulation',
      'Site.Magic.Ripple.Description':
        'Chaque bouton ondule dès l’appui et rebondit sur ses bords. Appuyez dessus.',
      'Site.Magic.Ripple.Primary.Action': 'Principal',
      'Site.Magic.Ripple.Secondary.Action': 'Secondaire',
      'Site.Magic.Ripple.Ghost.Action': 'Fantôme',
      'Site.Magic.Ripple.Pearl.Action': 'Perle',
      'Site.Magic.Ripple.Big.Action': 'Un gros bouton montre le rebond',
      'Site.Magic.Outline.Title': 'Contour magique',
      'Site.Magic.Outline.Description':
        'Pour tout ce qui écoute. Activez la voix et le champ prend vie.',
      'Site.Magic.Outline.Photo.Label': 'Décrire la photo',
      'Site.Magic.Outline.Listening.Placeholder': 'Écoute',
      'Site.Magic.Outline.Idle.Placeholder': 'Écrivez ou utilisez votre voix',
      'Site.Magic.Outline.Stop.Label': 'Arrêter la voix',
      'Site.Magic.Outline.Start.Label': 'Démarrer la voix',
      'Site.Magic.Outline.Stop.Action': 'Arrêter',
      'Site.Magic.Outline.Voice.Action': 'Voix',
      'Site.Magic.Glass.Title': 'Verre liquide',
      'Site.Magic.Glass.Description': 'Passez le pointeur sur le panneau.',
      'Site.Magic.Glass.Photos.Title': 'Métadonnées de la photo',
      'Site.Magic.Glass.Photos.Description': '12 photos décrites. 3 en attente de vous.',
      'Site.Magic.Review.Action': 'Vérifier',
      'Site.Magic.Later.Action': 'Plus tard',
      'Site.Magic.Shimmer.Title': 'Miroitement et nacre',
      'Site.Magic.Shimmer.Description': 'Un reflet sur le texte nouveau ou en cours.',
      'Site.Magic.Shimmer.Sample.Text': 'Rédaction de votre description',
      'Site.Magic.Shimmer.New.State': 'Nouveau',
      'Site.Magic.Particles.Title': 'Particules',
      'Site.Magic.Particles.Description':
        'Un seul système réutilisable : local à une boîte ou sur tout l’écran, en rafale ou en ambiance continue. Cliquez sur la scène.',
      'Site.Magic.Particles.Amount.Label': 'Quantité',
      'Site.Magic.Particles.Mood.Start.Action': 'Garder le mouvement',
      'Site.Magic.Particles.Mood.Stop.Action': 'Arrêter l’ambiance',
      'Site.Magic.Particles.Screen.Action': 'Sur tout l’écran',
      'Site.Magic.Popups.Title': 'Fenêtres en verre et focus nacré',
      'Site.Magic.Popups.Description':
        'Les fenêtres et les menus sont en verre liquide. Appuyez sur Tab : le focus est un halo nacré doux.',
      'Site.Magic.Popups.Open.Action': 'Ouvrir une fenêtre en verre',
      'Site.Magic.Popups.Menu.Label': 'Menu',
      'Site.Magic.Popups.Menu.CopyLink.Action': 'Copier le lien',
      'Site.Magic.Popups.Menu.Share.Action': 'Partager',
      'Site.Magic.Popups.Menu.Delete.Action': 'Supprimer',
      'Site.Magic.Popups.Focus.Label': 'Appuyez sur Tab pour arriver ici',
      'Site.Magic.Popups.Focus.Placeholder': 'Mettez le focus ici',
      'Site.Magic.Orb.Title': 'Orbe d’écoute',
      'Site.Magic.Orb.Description':
        'Elle suit votre micro. L’audio reste dans la page et n’est jamais enregistré.',
      'Site.Magic.Orb.Listen.Action': 'Écouter',
      'Site.Magic.Orb.Stop.Action': 'Arrêter l’écoute',
      'Site.Magic.Orb.Denied.Error': 'Micro bloqué. Autorisez-le dans le navigateur pour essayer.',
      'Site.Magic.Orb.Unavailable.Error': 'Ce navigateur n’a pas accès au micro.',
      'Site.Magic.Next.Title': 'À venir',
      'Site.Magic.Next.Built.State': 'Fait',
      'Site.Magic.Next.Upcoming.State': 'Prochain',
      'Site.Magic.Next.Ripple.Title': 'Ondulation',
      'Site.Magic.Next.Ripple.Description':
        'Chaque bouton ondule dès l’appui et rebondit sur ses bords.',
      'Site.Magic.Next.MagicOutline.Title': 'Contour magique',
      'Site.Magic.Next.MagicOutline.Description':
        'Une bordure nacrée et scintillante pour tout ce qui écoute.',
      'Site.Magic.Next.Pearl.Title': 'Perle',
      'Site.Magic.Next.Pearl.Description': 'Une surface irisée avec un reflet brillant.',
      'Site.Magic.Next.LiquidGlass.Title': 'Verre liquide',
      'Site.Magic.Next.LiquidGlass.Description':
        'Des panneaux flous avec un liseré lumineux et une lumière qui vous suit.',
      'Site.Magic.Next.Shimmer.Title': 'Miroitement',
      'Site.Magic.Next.Shimmer.Description':
        'Un reflet qui glisse sur le texte en cours ou nouveau.',
      'Site.Magic.Next.Particles.Title': 'Particules',
      'Site.Magic.Next.Particles.Description':
        'Étincelles, confettis, feux d’artifice, neige, braises : local ou plein écran.',
      'Site.Magic.Next.GlassPopups.Title': 'Fenêtres et menus en verre',
      'Site.Magic.Next.GlassPopups.Description':
        'Les fenêtres deviennent du verre liquide sur une page légèrement floutée.',
      'Site.Magic.Next.PearlFocus.Title': 'Anneau de focus nacré',
      'Site.Magic.Next.PearlFocus.Description':
        'Le focus au clavier dessine un halo nacré doux sur chaque contrôle.',
      'Site.Magic.Next.ListeningOrb.Title': 'Orbe d’écoute',
      'Site.Magic.Next.ListeningOrb.Description': 'Une orbe nacrée qui respire avec votre voix.',
      'Site.Magic.Rules.Title': 'Règles',
      'Site.Magic.Rules.Answer.Description':
        'La magie répond à une action ou à un état. Elle ne décore jamais un écran au repos.',
      'Site.Magic.Rules.Color.Description':
        'La couleur et la lumière changent, jamais la taille ni la position d’un contrôle.',
      'Site.Magic.Rules.Motion.Description':
        'La réduction du mouvement arrête l’animation et garde l’apparence.',
      'Site.Magic.Rules.OneAtATime.Description': 'Un seul effet magique à la fois par vue.',
    },
    {
      'Site.Magic.Description':
        'Where our UIs are going: clean, minimal, pearlescent, with a little glimmer. Everything here is live.',
      'Site.Magic.Ripple.Title': 'Ripple',
      'Site.Magic.Ripple.Description':
        'Every button answers a press with a ring from where you pressed. It bounces off the edges. Press them.',
      'Site.Magic.Ripple.Primary.Action': 'Primary',
      'Site.Magic.Ripple.Secondary.Action': 'Secondary',
      'Site.Magic.Ripple.Ghost.Action': 'Ghost',
      'Site.Magic.Ripple.Pearl.Action': 'Pearl',
      'Site.Magic.Ripple.Big.Action': 'A big button shows the bounce',
      'Site.Magic.Outline.Title': 'Magic outline',
      'Site.Magic.Outline.Description':
        'For anything that listens. Turn on voice and the field comes alive.',
      'Site.Magic.Outline.Photo.Label': 'Describe the photo',
      'Site.Magic.Outline.Listening.Placeholder': 'Listening',
      'Site.Magic.Outline.Idle.Placeholder': 'Type or use your voice',
      'Site.Magic.Outline.Stop.Label': 'Stop voice',
      'Site.Magic.Outline.Start.Label': 'Start voice',
      'Site.Magic.Outline.Stop.Action': 'Stop',
      'Site.Magic.Outline.Voice.Action': 'Voice',
      'Site.Magic.Glass.Title': 'Liquid glass',
      'Site.Magic.Glass.Description': 'Move the pointer over the panel.',
      'Site.Magic.Glass.Photos.Title': 'Photo metadata',
      'Site.Magic.Glass.Photos.Description': '12 photos described. 3 waiting for you.',
      'Site.Magic.Review.Action': 'Review',
      'Site.Magic.Later.Action': 'Later',
      'Site.Magic.Shimmer.Title': 'Shimmer and pearl',
      'Site.Magic.Shimmer.Description': 'A glint over text that is new or working.',
      'Site.Magic.Shimmer.Sample.Text': 'Writing your description',
      'Site.Magic.Shimmer.New.State': 'New',
      'Site.Magic.Particles.Title': 'Particles',
      'Site.Magic.Particles.Description':
        'One reusable system: local to a box or over the whole screen, a burst or a continuous mood. Click the stage.',
      'Site.Magic.Particles.Amount.Label': 'Amount',
      'Site.Magic.Particles.Mood.Start.Action': 'Keep it going',
      'Site.Magic.Particles.Mood.Stop.Action': 'Stop the mood',
      'Site.Magic.Particles.Screen.Action': 'Over the whole screen',
      'Site.Magic.Popups.Title': 'Glass popups and pearl focus',
      'Site.Magic.Popups.Description':
        'Dialogs and menus are liquid glass. Press Tab: focus is a soft pearl halo.',
      'Site.Magic.Popups.Open.Action': 'Open a glass dialog',
      'Site.Magic.Popups.Menu.Label': 'Menu',
      'Site.Magic.Popups.Menu.CopyLink.Action': 'Copy link',
      'Site.Magic.Popups.Menu.Share.Action': 'Share',
      'Site.Magic.Popups.Menu.Delete.Action': 'Delete',
      'Site.Magic.Popups.Focus.Label': 'Press Tab to here',
      'Site.Magic.Popups.Focus.Placeholder': 'Focus me',
      'Site.Magic.Orb.Title': 'Listening orb',
      'Site.Magic.Orb.Description':
        'It follows your microphone. Audio stays in the page and is never recorded.',
      'Site.Magic.Orb.Listen.Action': 'Listen',
      'Site.Magic.Orb.Stop.Action': 'Stop listening',
      'Site.Magic.Orb.Denied.Error': 'Microphone blocked. Allow it in the browser to try.',
      'Site.Magic.Orb.Unavailable.Error': 'This browser has no microphone access.',
      'Site.Magic.Next.Title': 'What is coming',
      'Site.Magic.Next.Built.State': 'Built',
      'Site.Magic.Next.Upcoming.State': 'Next',
      'Site.Magic.Next.Ripple.Title': 'Ripple',
      'Site.Magic.Next.Ripple.Description':
        'Every button ripples from the press and bounces off its edges.',
      'Site.Magic.Next.MagicOutline.Title': 'Magic outline',
      'Site.Magic.Next.MagicOutline.Description':
        'A pearl, sparkling border for anything that listens.',
      'Site.Magic.Next.Pearl.Title': 'Pearl',
      'Site.Magic.Next.Pearl.Description': 'An iridescent surface with a gloss sweep.',
      'Site.Magic.Next.LiquidGlass.Title': 'Liquid glass',
      'Site.Magic.Next.LiquidGlass.Description':
        'Blurred panels with a bright rim and a light that follows you.',
      'Site.Magic.Next.Shimmer.Title': 'Shimmer',
      'Site.Magic.Next.Shimmer.Description':
        'A glint that passes over text that is working or new.',
      'Site.Magic.Next.Particles.Title': 'Particles',
      'Site.Magic.Next.Particles.Description':
        'Sparkles, confetti, fireworks, snow, embers: local or full screen.',
      'Site.Magic.Next.GlassPopups.Title': 'Glass dialogs and menus',
      'Site.Magic.Next.GlassPopups.Description':
        'Popups become liquid glass over a softly blurred page.',
      'Site.Magic.Next.PearlFocus.Title': 'Pearl focus ring',
      'Site.Magic.Next.PearlFocus.Description':
        'Keyboard focus draws a soft pearl halo on every control.',
      'Site.Magic.Next.ListeningOrb.Title': 'Listening orb',
      'Site.Magic.Next.ListeningOrb.Description': 'A pearl orb that breathes with your voice.',
      'Site.Magic.Rules.Title': 'Rules',
      'Site.Magic.Rules.Answer.Description':
        'Magic answers an action or a state. It never decorates an idle screen.',
      'Site.Magic.Rules.Color.Description':
        'Color changes and light, never size or position of a control.',
      'Site.Magic.Rules.Motion.Description':
        'Reduced motion turns the movement off and keeps the look.',
      'Site.Magic.Rules.OneAtATime.Description': 'One magic thing at a time per view.',
    },
  ),
);

export const { useT: useMagicT } = createI18n(magicMessages);
