/**
 * catalog.ts: the French and English strings of the ui package's own controls
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test.
 * Only text the package itself shows lives here; labels an app passes in stay the app's own.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';

export const uiControlMessages = registerCatalog(
  'ui',
  defineMessages(
    {
      'Ui.Button.Loading.Label': 'Chargement',
      'Ui.SplitPane.Resize.Label': 'Redimensionner les panneaux',
      'Ui.Backdrop.Blur.Label': 'Flou d’arrière-plan',
      'Ui.Backdrop.Darkness.Label': 'Obscurité de l’arrière-plan',
      'Ui.Backdrop.Reset.Action': 'Réinitialiser',
      'Ui.LanguageSwitcher.Label': 'Langue',
      'Ui.LanguageSwitcher.French.Label': 'Français',
      'Ui.LanguageSwitcher.English.Label': 'English',
      'Ui.LanguageSwitcher.French.Short': 'FR',
      'Ui.LanguageSwitcher.English.Short': 'EN',
      'Ui.LanguageSwitcher.SwitchTo.Label': 'Passer en {language}',
      'Ui.Webcam.Start.Action': 'Activer la caméra',
      'Ui.Webcam.Stop.Action': 'Couper la caméra',
      'Ui.Webcam.Snapshot.Action': 'Prendre une photo',
      'Ui.Webcam.Mirror.Label': 'Effet miroir',
      'Ui.Webcam.Input.Label': 'Caméra',
      'Ui.Webcam.Default.Label': 'Caméra par défaut',
      'Ui.Webcam.Preview.Label': 'Aperçu de la caméra',
      'Ui.Webcam.Unsupported.Empty': 'Ce navigateur ne donne pas accès à la caméra.',
      'Ui.Webcam.Saved.NotFound': 'Caméra enregistrée (introuvable)',
      'Ui.Webcam.Saved.Hint':
        'La caméra enregistrée n’est plus branchée. La caméra par défaut est utilisée.',
      'Ui.ColorPicker.Saturation.Label': 'Saturation et luminosité',
      'Ui.ColorPicker.Hue.Label': 'Teinte',
      'Ui.ColorPicker.Hex.Label': 'Code hexadécimal',
      'Ui.ColorPicker.Hex.Error': 'Entrez une couleur hexadécimale, par exemple #7cf2c4.',
      'Ui.ColorPicker.Palette.Label': 'Couleurs suggérées',
      'Ui.ColorPicker.Swatch.Label': 'Choisir {hex}',
      'Ui.Pager.Label': 'Pages',
      'Ui.Pager.Position.Label': 'Page {page} sur {total}',
      'Ui.Pager.First.Action': 'Première page',
      'Ui.Pager.Prev.Action': 'Page précédente',
      'Ui.Pager.Next.Action': 'Page suivante',
      'Ui.Pager.Last.Action': 'Dernière page',
    },
    {
      'Ui.Button.Loading.Label': 'Loading',
      'Ui.SplitPane.Resize.Label': 'Resize panels',
      'Ui.Backdrop.Blur.Label': 'Background blur',
      'Ui.Backdrop.Darkness.Label': 'Background darkness',
      'Ui.Backdrop.Reset.Action': 'Reset',
      'Ui.LanguageSwitcher.Label': 'Language',
      'Ui.LanguageSwitcher.French.Label': 'Français',
      'Ui.LanguageSwitcher.English.Label': 'English',
      'Ui.LanguageSwitcher.French.Short': 'FR',
      'Ui.LanguageSwitcher.English.Short': 'EN',
      'Ui.LanguageSwitcher.SwitchTo.Label': 'Switch to {language}',
      'Ui.Webcam.Start.Action': 'Turn on the camera',
      'Ui.Webcam.Stop.Action': 'Turn off the camera',
      'Ui.Webcam.Snapshot.Action': 'Take a photo',
      'Ui.Webcam.Mirror.Label': 'Mirror view',
      'Ui.Webcam.Input.Label': 'Camera',
      'Ui.Webcam.Default.Label': 'Default camera',
      'Ui.Webcam.Preview.Label': 'Camera preview',
      'Ui.Webcam.Unsupported.Empty': 'This browser cannot reach the camera.',
      'Ui.Webcam.Saved.NotFound': 'Saved camera (not found)',
      'Ui.Webcam.Saved.Hint':
        'The saved camera is no longer connected. The default camera is used.',
      'Ui.ColorPicker.Saturation.Label': 'Saturation and brightness',
      'Ui.ColorPicker.Hue.Label': 'Hue',
      'Ui.ColorPicker.Hex.Label': 'Hex code',
      'Ui.ColorPicker.Hex.Error': 'Enter a hex colour, for example #7cf2c4.',
      'Ui.ColorPicker.Palette.Label': 'Suggested colours',
      'Ui.ColorPicker.Swatch.Label': 'Choose {hex}',
      'Ui.Pager.Label': 'Pages',
      'Ui.Pager.Position.Label': 'Page {page} of {total}',
      'Ui.Pager.First.Action': 'First page',
      'Ui.Pager.Prev.Action': 'Previous page',
      'Ui.Pager.Next.Action': 'Next page',
      'Ui.Pager.Last.Action': 'Last page',
    },
  ),
);

export const { useT: useUiT } = createI18n(uiControlMessages);
