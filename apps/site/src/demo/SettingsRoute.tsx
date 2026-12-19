/**
 * SettingsRoute.tsx: mounts the shell Settings window at /settings (section in ?settings=), the grower's settings.
 *
 * Context: the demo is where every shell feature is shown, so its Settings window carries the
 * app-specific sections: profile (ProfileSettings), audio (AudioSettingsPage) and security
 * (SecurityPanel). Language and theme are the app's own, so the window uses them live.
 * Gotcha: section and language both come from the URL or the app, never from a copy in the shell.
 */
import { AudioSettingsPage } from '@blue-design/audio';
import { useLocale } from '@blue-design/i18n';
import {
  BACKDROP_SCREENSHOT,
  BLUE_DESIGN_ACCENT_SHADOW,
  BLUE_DESIGN_LOGO,
  type SectionId,
  SecurityPanel,
  SettingsWindow,
  sectionFromSearch,
} from '@blue-design/shell';
import { defaultPreferences } from '@blue-design/systems';
import { useTheme } from '@blue-design/tokens';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useFieldT } from './catalog.field';
import { resetFarm } from './farmPrefs';
import { ProfileSettings, toThemeMode } from './ProfileSettings';
import { resetProfilePreferences } from './profileStore';
import { ShortcutSettings } from './ShortcutSettings';

declare const __BLUE_DESIGN_VERSION__: string | undefined;
declare const __BLUE_DESIGN_BUILD_TIME__: string | undefined;

const RESETTABLE: readonly SectionId[] = ['profile'];

/** Look of the signed-out sign-in card: the Blue Design mark and a blurred shot of this app. */
const SIGN_IN_BRAND = {
  name: 'Blue Design',
  logo: BLUE_DESIGN_LOGO,
  backdrop: BACKDROP_SCREENSHOT,
  accentShadow: BLUE_DESIGN_ACCENT_SHADOW,
};

export function SettingsRoute() {
  const t = useFieldT();
  const navigate = useNavigate();
  const { locale, setLocale } = useLocale();
  const theme = useTheme();
  const about = {
    name: 'Blue Design',
    version: typeof __BLUE_DESIGN_VERSION__ === 'string' ? __BLUE_DESIGN_VERSION__ : '',
    builtAt:
      typeof __BLUE_DESIGN_BUILD_TIME__ === 'string' ? __BLUE_DESIGN_BUILD_TIME__ : undefined,
    links: [{ label: t('Demo.Grower.About.Site.Label'), href: 'https://alderoberge.com/design' }],
  };
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const section = sectionFromSearch(searchStr) ?? 'appearance';
  const lang = locale === 'en' ? 'en' : 'fr';

  const onSection = (s: SectionId) => {
    void navigate({ to: '/demo/settings', search: { settings: s } });
  };

  const onReset = (s: SectionId) => {
    if (s !== 'profile') return;
    resetProfilePreferences();
    resetFarm();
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
      about={about}
      shortcuts={[{ action: t('Demo.Grower.Shortcuts.Palette.Label'), keys: 'Ctrl+K' }]}
      wipe={{ databases: ['apds'], localKeyPrefixes: ['apds:'] }}
      extra={{
        profile: <ProfileSettings />,
        shortcuts: <ShortcutSettings />,
        audio: <AudioSettingsPage />,
        security: <SecurityPanel brand={SIGN_IN_BRAND} />,
      }}
      resettable={RESETTABLE}
      onReset={onReset}
    />
  );
}
