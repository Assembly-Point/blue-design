/**
 * ProfileSettings.tsx: the "profile" section of the Settings window: the grower (name, colour), the farm
 * (name, weight unit, harvest alerts) and the preferences (language, theme, density).
 *
 * Context: the section is mounted by SettingsRoute as app content. Changes apply at once: a
 * language or theme choice changes the page, not on the next visit. Undo sits above the card.
 * Gotcha: the theme value 'system' is 'auto' in @blue-design/tokens.
 */

import { useLocale } from '@blue-design/i18n';
import { useT } from '@blue-design/shell';
import { type Preferences, PreferencesForm, ProfileCard } from '@blue-design/systems';
import { useTheme } from '@blue-design/tokens';
import { Button } from '@blue-design/ui';
import { Undo2 } from 'lucide-react';
import { Ds } from '../farm/xray';
import { FarmSettingsCard } from './FarmSettingsCard';
import {
  editProfile,
  setPreferences,
  undoProfile,
  useCanUndo,
  useProfileData,
} from './profileStore';

/** The theme choice as @blue-design/tokens stores it. */
export function toThemeMode(theme: Preferences['theme']): 'light' | 'dark' | 'auto' {
  return theme === 'system' ? 'auto' : theme;
}

export function ProfileSettings() {
  const t = useT();
  const data = useProfileData();
  const canUndo = useCanUndo();
  const { locale, setLocale } = useLocale();
  const theme = useTheme();
  const lang = locale === 'en' ? 'en' : 'fr';

  const onPreferences = (patch: Partial<Preferences>) => {
    setPreferences(patch);
    if (patch.language) setLocale(patch.language);
    if (patch.theme) theme.setMode(toThemeMode(patch.theme));
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {canUndo && (
        <div role="status" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={undoProfile} icon={<Undo2 size={16} aria-hidden />}>
            {t('Shell.Undo.Action')}
          </Button>
        </div>
      )}
      <Ds name="ProfileCard">
        <ProfileCard profile={data.profile} onEdit={editProfile} lang={lang} />
      </Ds>
      <FarmSettingsCard />
      <Ds name="PreferencesForm">
        <PreferencesForm value={data.preferences} onChange={onPreferences} lang={lang} />
      </Ds>
    </div>
  );
}
