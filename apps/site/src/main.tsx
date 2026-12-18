/**
 * main.tsx: the entry point of the APDS wiki (the site at /design), the first file the browser runs.
 *
 * Where it lives: apps/site/src, loaded by index.html. The site is the front door of APDS: the
 * wiki, the roadmap, the status page and the design system's documentation all start here.
 * Problem: the app bundle is large, and a blank page while it downloads looks broken.
 * What it does: paints the SplashScreen at once with the loading steps, then loads boot.tsx (every
 * service and the router) and lets it replace the splash. If the chunk fails to load, the splash
 * shows the failure and a reload button.
 * Gotcha: import nothing heavy here. Anything imported statically is in the bundle that must load
 * before the splash can paint; the app goes in boot.tsx.
 */
import '@apds/adaptive/adaptive.css';
import { detectBrowserLocale, translate } from '@apds/i18n';
import { SplashScreen } from '@apds/ui';
import { createRoot } from 'react-dom/client';
import { bootMessages } from './boot.i18n';
import { type BootPhase, bootSteps } from './bootSteps';
import './styles.css';

const el = document.getElementById('root');
if (el) {
  const root = createRoot(el);
  const locale = detectBrowserLocale();
  const t = (key: keyof typeof bootMessages.fr) => translate(bootMessages, locale, key);
  const show = (phase: BootPhase) =>
    root.render(
      <SplashScreen
        className="site-boot"
        title="APDS"
        status={phase === 'failed' ? t('Site.Boot.Failed.Status') : t('Site.Boot.Status')}
        steps={bootSteps(phase, { code: t('Site.Boot.Code.Step'), page: t('Site.Boot.Page.Step') })}
        slowLabel={t('Site.Boot.Slow.Text')}
        retryLabel={t('Site.Boot.Reload.Action')}
        onRetry={() => window.location.reload()}
      />,
    );

  show('code');
  import('./boot')
    .then(({ startApp }) => {
      show('page');
      startApp(root);
    })
    .catch((error: unknown) => {
      console.error(error);
      show('failed');
    });
}
