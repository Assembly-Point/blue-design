/**
 * SiteContextMenu.tsx: the right-click menu of the whole site, with the rows only this app can run.
 *
 * Where it lives: apps/site/src, mounted once in Layout so every page, popup and 404 has it.
 * What it does: GlobalContextMenu (packages/commands) builds the rows for what was clicked and the page.
 * This adds the site rows after them: the search palette, a Go to list of every page, the theme switch
 * and the language.
 * Gotcha: places with their own menu (a Kanban card, a node, the drawing board) keep it, because they
 * handle the right-click first.
 */
import { GlobalContextMenu, type MenuItem, openCommandPalette } from '@blue-design/commands';
import { useLocale } from '@blue-design/i18n';
import { useTheme } from '@blue-design/tokens';
import { useNavigate } from '@tanstack/react-router';
import { Check, Compass, Languages, Moon, Search, Sun } from 'lucide-react';
import { useCallback } from 'react';
import { useSiteT } from './i18n';
import { NAV, navLabel } from './nav';

export function SiteContextMenu() {
  const t = useSiteT();
  const navigate = useNavigate();
  const { locale, setLocale } = useLocale();
  const { resolvedMode, setMode } = useTheme();
  const dark = resolvedMode === 'dark';

  const extra = useCallback((): MenuItem[] => {
    return [
      {
        id: 'search',
        label: t('Site.Search.Label'),
        icon: Search,
        shortcut: 'mod+k',
        run: openCommandPalette,
      },
      {
        id: 'go-to',
        label: t('Site.Context.GoTo.Label'),
        icon: Compass,
        children: NAV.map((n) => ({
          id: n.to,
          label: navLabel(t, n),
          icon: n.Icon,
          run: () => void navigate({ to: n.to }),
        })),
      },
      {
        id: 'theme',
        label: dark ? t('Site.Theme.ToLight.Action') : t('Site.Theme.ToDark.Action'),
        icon: dark ? Sun : Moon,
        run: () => setMode(dark ? 'light' : 'dark'),
      },
      {
        id: 'language',
        label: t('Site.Context.Language.Label'),
        icon: Languages,
        children: [
          // Each language is written in its own name.
          {
            id: 'fr',
            label: 'Français',
            icon: locale === 'fr' ? Check : Languages,
            run: () => setLocale('fr'),
          },
          {
            id: 'en',
            label: 'English',
            icon: locale === 'en' ? Check : Languages,
            run: () => setLocale('en'),
          },
        ],
      },
    ];
  }, [t, navigate, locale, setLocale, dark, setMode]);

  return <GlobalContextMenu extra={extra} lang={locale === 'fr' ? 'fr' : 'en'} />;
}
