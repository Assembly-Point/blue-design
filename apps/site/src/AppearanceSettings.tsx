/**
 * AppearanceSettings.tsx: the "Appearance" settings page, where a visitor picks how the wiki looks.
 *
 * Where it lives: apps/site/src, the /settings/appearance route (see Urls.tsx for the settings tree).
 * Problem: people read the wiki in very different conditions (bright sun, night, a small phone).
 * They need one obvious place to choose the skin and the light or dark mode.
 * What it does: renders the shared ThemePicker from @blue-design/tokens as swatches, in the current language.
 * Gotcha: the picker only writes the choice. The look itself comes from the tokens package, so a
 * new skin needs no change here.
 */
import { useLocale } from '@blue-design/i18n';
import { ThemePicker } from '@blue-design/tokens';

/** /settings/appearance: skin, mode, UI size (50 to 130 percent), units and blue light filter. */
export function AppearanceSettingsPage() {
  const { locale } = useLocale();
  return (
    <div className="max-w-[48rem]">
      <ThemePicker variant="swatches" locale={locale === 'en' ? 'en' : 'fr'} />
    </div>
  );
}
