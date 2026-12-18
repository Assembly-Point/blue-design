/**
 * ProfileSettings.tsx: the "profile" section of the Settings window (name, colour, preferences).
 *
 * Context: the section is mounted by SettingsRoute as app content. Changes apply at once: a
 * language or theme choice changes the page, not on the next visit. Undo sits above the card.
 * Gotcha: the theme value 'system' is 'auto' in @apds/tokens.
 */

import { useLocale } from '@apds/i18n';
import { useT } from '@apds/shell';
import { type Preferences, PreferencesForm, ProfileCard } from '@apds/systems';
import { SKINS, unitsStore, useTheme } from '@apds/tokens';
import { Button } from '@apds/ui';
import { Undo2 } from 'lucide-react';
import { useEffect } from 'react';
import {
  editProfile,
  setPreferences,
  undoProfile,
  useCanUndo,
  useProfileData,
} from './profileStore';

/** Sets --ap-text-scale on the root (1 = 100 %); the base font size in @apds/tokens follows it. */
export function applyTextScale(percent: number): void {
  document.documentElement.style.setProperty('--ap-text-scale', String(percent / 100));
}

/** The theme choice as @apds/tokens stores it. */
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

  // The saved text size applies on every visit, not only after a change.
  useEffect(() => applyTextScale(data.preferences.scale), [data.preferences.scale]);

  const onPreferences = (patch: Partial<Preferences>) => {
    setPreferences(patch);
    if (patch.language) setLocale(patch.language);
    if (patch.theme) theme.setMode(toThemeMode(patch.theme));
    if (patch.units) unitsStore.set({ units: patch.units === 'imperial' ? 'in' : 'mm' });
    if (patch.scale !== undefined) applyTextScale(patch.scale);
  };

  const skins = SKINS.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }));

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {canUndo && (
        <div role="status" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={undoProfile} icon={<Undo2 size={16} aria-hidden />}>
            {t('Shell.Undo.Action')}
          </Button>
        </div>
      )}
      <ProfileCard profile={data.profile} onEdit={editProfile} lang={lang} />
      <PreferencesForm
        value={data.preferences}
        onChange={onPreferences}
        lang={lang}
        skins={skins}
        skin={theme.skin}
        onSkin={(skin) => theme.set({ skin: skin as (typeof SKINS)[number] })}
      />
    </div>
  );
}
