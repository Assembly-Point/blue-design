/**
 * EquipmentStatus.tsx: the state of the farm's equipment (sensors, irrigation pumps, frost alarm, scale, ovens, nets).
 *
 * Where it lives: apps/site/src/farm, shown on the Status page under the software rows.
 * Problem: at 5 a.m. in the rows, "is it the pump or the software?" has to be answered at a glance.
 * What it does: a Meter with the share of equipment on alert, then one list per group, each row with a state dot,
 * the note and a Badge that says the state in words (never colour alone).
 * Gotcha: states come from opsData.ts, a fixed sample. Unknown equipment would show as a warning, never as ok.
 */
import { Meter } from '@blue-design/charts';
import { Badge, type BadgeTone, cn } from '@blue-design/ui';
import { useMemo } from 'react';
import { useSiteT } from '../i18n';
import { useLang } from '../useLang';
import { useFarmOpsT } from './catalog.farmOps';
import { L } from './domain';
import { EQUIPMENT, GROUPS, type OpsState, summarize } from './opsData';
import { Ds } from './xray';

const TONE: Record<OpsState, BadgeTone> = { ok: 'ok', warn: 'warn', down: 'bad' };
const DOT: Record<OpsState, string> = { ok: 'bg-ok', warn: 'bg-warn', down: 'bg-bad' };
const STATE_KEY = {
  ok: 'Site.Services.State.Ok',
  warn: 'Site.Services.State.Warn',
  down: 'Site.Services.State.Down',
} as const;
const GROUP_KEY = {
  sensors: 'Site.FarmOps.Group.Sensors.Title',
  pumps: 'Site.FarmOps.Group.Pumps.Title',
  frost: 'Site.FarmOps.Group.Frost.Title',
  scale: 'Site.FarmOps.Group.Scale.Title',
  ovens: 'Site.FarmOps.Group.Ovens.Title',
  nets: 'Site.FarmOps.Group.Nets.Title',
} as const;

export function EquipmentStatus() {
  const t = useFarmOpsT();
  const site = useSiteT();
  const lang = useLang();
  const sum = useMemo(() => summarize(), []);
  return (
    <section aria-labelledby="equipment-title" className="mt-10">
      <h2 id="equipment-title" className="mt-0 mb-3 text-xl font-semibold">
        {t('Site.FarmOps.Equipment.Title')}
      </h2>
      <div className="mb-5 max-w-md">
        <Ds name="Meter">
          <Meter
            label={t('Site.FarmOps.Equipment.Alert.Label')}
            value={sum.alertPct}
            warn={25}
            bad={50}
            format={(v) => `${v}\u00a0%`}
          />
        </Ds>
        <p className="mt-1 mb-0 text-xs text-mute">
          {t('Site.FarmOps.Equipment.Alert.Detail', {
            count: sum.warn + sum.down,
            total: sum.total,
          })}
        </p>
      </div>
      {GROUPS.map((g) => {
        const rows = EQUIPMENT.filter((e) => e.group === g);
        if (rows.length === 0) return null;
        return (
          <div key={g} className="mb-5">
            <h3 className="mt-0 mb-1 text-sm font-semibold text-mute">{t(GROUP_KEY[g])}</h3>
            <Ds name="Badge">
              <ul className="m-0 list-none p-0">
                {rows.map((e) => (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-3"
                  >
                    <span
                      className={cn('size-2.5 shrink-0 rounded-full', DOT[e.state])}
                      aria-hidden
                    />
                    <span className="font-medium">{L(e.name, lang)}</span>
                    <span className="min-w-0 basis-full text-sm text-mute sm:ml-auto sm:basis-auto sm:text-right">
                      {L(e.note, lang)}
                    </span>
                    <Badge tone={TONE[e.state]}>{site(STATE_KEY[e.state])}</Badge>
                  </li>
                ))}
              </ul>
            </Ds>
          </div>
        );
      })}
    </section>
  );
}
