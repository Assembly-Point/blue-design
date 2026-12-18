/**
 * Automations.tsx: the /automations page, a thin wrapper that passes the site language to the
 * automations editor. The rules, the runner and the run log live in packages/automations.
 */
import { RulesPage } from '@blue-design/automations';
import { useLang } from './useLang';

export function Automations() {
  const lang = useLang();
  return <RulesPage lang={lang} />;
}
