import { CiPill } from './CiPill';
import { buildCiFetcher } from './build-live';
import { NewBuildBanner } from './NewBuildBanner';
import { type Lang, LangContext } from './messages';

// One module-level fetcher, so CiPill's effect does not restart on every render.
const ciFetcher = buildCiFetcher();

/** Bottom strip for a new deployed build. Pass the app language (the shell strings follow it). */
export function BuildBanner({ lang = 'fr' }: { lang?: Lang }) {
  return (
    <LangContext.Provider value={lang}>
      <NewBuildBanner />
    </LangContext.Provider>
  );
}

/** Live CI pill: queued, running with ETA and refresh. Renders nothing when there is no run. */
export function BuildCi({ lang = 'fr' }: { lang?: Lang }) {
  return (
    <LangContext.Provider value={lang}>
      <CiPill fetcher={ciFetcher} />
    </LangContext.Provider>
  );
}
