import { I18nProvider, type Locale } from '@blue-design/i18n/core';
import { buildCiFetcher } from './build-live';
import { CiPill } from './CiPill';
import { NewBuildBanner } from './NewBuildBanner';

// One module-level fetcher, so CiPill's effect does not restart on every render.
const ciFetcher = buildCiFetcher();

/** Forces a language for its children when one is given; otherwise the app's own applies. */
function Language({ lang, children }: { lang?: Locale; children: React.ReactNode }) {
  if (!lang) return <>{children}</>;
  return (
    <I18nProvider initialLocale={lang} key={lang} persist={false}>
      {children}
    </I18nProvider>
  );
}

/** Bottom strip for a new deployed build. Pass the app language (the shell strings follow it). */
export function BuildBanner({ lang }: { lang?: Locale }) {
  return (
    <Language lang={lang}>
      <NewBuildBanner />
    </Language>
  );
}

/** Live CI pill: queued, running with ETA and refresh. Renders nothing when there is no run. */
export function BuildCi({ lang }: { lang?: Locale }) {
  return (
    <Language lang={lang}>
      <CiPill fetcher={ciFetcher} />
    </Language>
  );
}
