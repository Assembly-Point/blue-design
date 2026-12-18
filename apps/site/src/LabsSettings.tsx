/**
 * LabsSettings.tsx: the /settings/experimental page, one switch per experimental feature.
 *
 * Where it lives: apps/site/src, route in router.tsx. Flags come from labs.ts.
 * Problem: visitors must be able to try new features on their own terms, and see which ones are
 * still in test.
 * What it does: lists each flag from EXPERIMENTAL_FLAGS with its description, an Experimental badge
 * and a Switch. Off by default; the choice is remembered.
 */
import { Badge, Switch } from '@blue-design/ui';
import { EXPERIMENTAL_FLAGS, setFlag, useLabs } from './labs';
import { useLabsT } from './labs.i18n';

export function LabsSettingsPage() {
  const t = useLabsT();
  const { flags } = useLabs();
  return (
    <>
      <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
        {t('labs.exp.title')}
      </h1>
      <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{t('labs.exp.lead')}</p>
      <ul className="m-0 flex max-w-[48rem] list-none flex-col gap-3 p-0">
        {EXPERIMENTAL_FLAGS.map(({ id }) => (
          <li
            key={id}
            className="flex items-center gap-4 rounded-blue-design border border-line bg-panel p-4"
          >
            <div className="mr-auto flex min-w-0 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">
                {t(`labs.flag.${id}` as 'labs.flag.log-levels')}
                <Badge tone="warn">{t('labs.exp.badge')}</Badge>
              </span>
              <span className="text-sm text-mute">
                {t(`labs.flag.${id}.text` as 'labs.flag.log-levels.text')}
              </span>
            </div>
            <Switch
              label={t(`labs.flag.${id}` as 'labs.flag.log-levels')}
              checked={flags[id] === true}
              onChange={(on) => setFlag(id, on)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
