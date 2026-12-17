import { useLocale } from '@apds/i18n';
import { ThemePicker } from '@apds/tokens';

/** /settings/appearance: skin, mode, UI size (90 to 130 percent), units and blue light filter. */
export function AppearanceSettingsPage() {
  const { locale } = useLocale();
  return (
    <div className="max-w-[48rem]">
      <ThemePicker variant="swatches" locale={locale === 'en' ? 'en' : 'fr'} />
    </div>
  );
}
