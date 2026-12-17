/**
 * SettingsRoute.tsx: mounts the shell Settings window at /settings (section in ?settings=).
 *
 * Context: the demo is where every shell feature is shown, so its Settings window carries the
 * app-specific sections: profile (ProfileSettings), audio (AudioSettingsPage) and security
 * (SecurityPanel). Language and theme are the app's own, so the window uses them live.
 * Gotcha: section and language both come from the URL or the app, never from a copy in the shell.
 */
import { AudioSettingsPage } from '@apds/audio';
import { useLocale } from '@apds/i18n';
import { type SectionId, SecurityPanel, SettingsWindow, sectionFromSearch } from '@apds/shell';
import { useMe, useSystemClient } from '@apds/system-client';
import { defaultPreferences } from '@apds/systems';
import { useTheme } from '@apds/tokens';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { ProfileSettings, toThemeMode } from './ProfileSettings';
import { PushNotifications } from './PushNotifications';
import { resetProfilePreferences } from './profileStore';
import { ShortcutSettings } from './ShortcutSettings';

declare const __APDS_VERSION__: string | undefined;
declare const __APDS_BUILD_TIME__: string | undefined;

const ABOUT = {
  name: 'APDS',
  version: typeof __APDS_VERSION__ === 'string' ? __APDS_VERSION__ : '',
  builtAt: typeof __APDS_BUILD_TIME__ === 'string' ? __APDS_BUILD_TIME__ : undefined,
  links: [{ label: 'Site', href: 'https://alderoberge.com/design' }],
};

const RESETTABLE: readonly SectionId[] = ['profile'];

export function SettingsRoute() {
  const navigate = useNavigate();
  const { locale, setLocale } = useLocale();
  const theme = useTheme();
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const section = sectionFromSearch(searchStr) ?? 'appearance';
  const lang = locale === 'en' ? 'en' : 'fr';
  const me = useMe();
  const client = useSystemClient();
  // Cloud deletion is offered only to a signed-in person.
  const signedIn = me.data?.signedIn === true && !!me.data.account;
  const deleteCloud = signedIn ? () => client.deleteMyData() : undefined;

  const onSection = (s: SectionId) => {
    void navigate({ to: '/demo/settings', search: { settings: s } });
  };

  const onReset = (s: SectionId) => {
    if (s !== 'profile') return;
    resetProfilePreferences();
    setLocale(defaultPreferences.language);
    theme.setMode(toThemeMode(defaultPreferences.theme));
  };

  return (
    <SettingsWindow
      variant="sidebar"
      section={section}
      onSection={onSection}
      lang={lang}
      onLang={setLocale}
      about={ABOUT}
      shortcuts={[{ action: 'Palette', keys: 'Ctrl+K' }]}
      wipe={{ databases: ['apds'], localKeyPrefixes: ['apds:'] }}
      deleteCloud={deleteCloud}
      extra={{
        profile: (
          <>
            <ProfileSettings />
            <PushNotifications />
          </>
        ),
        shortcuts: <ShortcutSettings />,
        audio: <AudioSettingsPage />,
        security: <SecurityPanel />,
      }}
      resettable={RESETTABLE}
      onReset={onReset}
    />
  );
}
