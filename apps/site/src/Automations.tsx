/**
 * Automations.tsx: the /automations page, the farm's chores that run by themselves.
 *
 * Where it lives: apps/site/src, the /automations route. The rules, the runner and the run log live in
 * packages/automations; this page passes the site language, installs the four starter rules on the first
 * visit (irrigation, frost alert, pick-ready notice, buyer summary) and adds simulated field sensors so
 * a visitor can watch a rule fire.
 * Gotcha: the sensors only write a storage key. The runner sees that the key changed, never its value, so
 * each button stands for "the sensor crossed its threshold" (see farm/automationSeed.ts).
 */
import { RulesPage } from '@blue-design/automations';
import { Badge, Button } from '@blue-design/ui';
import { Droplets, Snowflake, Sprout } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { useProjectT } from './catalog.project';
import { SENSOR, seedFarmRules } from './farm/automationSeed';
import { Ds } from './farm/xray';
import { useLang } from './useLang';

type Sensor = (typeof SENSOR)[keyof typeof SENSOR];

/** The last reading of one sensor, live across tabs. */
function useReading(sensor: Sensor) {
  return useSyncExternalStore(
    (fn) => sensor.subscribe(fn),
    () => JSON.stringify(sensor.get()),
    () => 'null',
  );
}

function Reading({ sensor, text }: { sensor: Sensor; text: (v: object) => string }) {
  const t = useProjectT();
  const raw = useReading(sensor);
  const value = JSON.parse(raw) as object | null;
  return (
    <Badge tone={value ? 'accent' : 'neutral'}>
      {value
        ? t('Site.Farm.Automations.Reading.Label', { value: text(value) })
        : t('Site.Farm.Automations.Reading.None')}
    </Badge>
  );
}

export function Automations() {
  const lang = useLang();
  const t = useProjectT();
  // First visit only: write the starter rules before RulesPage reads them.
  useState(() => seedFarmRules(t));
  // Remounting RulesPage re-reads the run log, which the sensors have just written to.
  const [logRev, setLogRev] = useState(0);
  const press = (write: () => void) => {
    write();
    setLogRev((n) => n + 1);
  };
  const num = (n: number) => new Intl.NumberFormat(lang).format(n);
  return (
    <>
      <Ds name="RulesPage">
        <RulesPage key={logRev} lang={lang} />
      </Ds>
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-4">
        <h2 className="m-0 text-lg font-semibold">{t('Site.Farm.Automations.Sensors.Title')}</h2>
        <p className="m-0 text-sm text-mute">{t('Site.Farm.Automations.Sensors.Text')}</p>
        <div className="flex flex-col gap-3 rounded-blue-design border border-line bg-panel p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              icon={<Droplets className="size-4" />}
              onClick={() => press(() => SENSOR.moisture.set({ pct: 17, at: Date.now() }))}
            >
              {t('Site.Farm.Automations.Moisture.Action')}
            </Button>
            <Reading
              sensor={SENSOR.moisture}
              text={(v) => `${num((v as { pct: number }).pct)} %`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              icon={<Snowflake className="size-4" />}
              onClick={() => press(() => SENSOR.frost.set({ celsius: 1.5, at: Date.now() }))}
            >
              {t('Site.Farm.Automations.Frost.Action')}
            </Button>
            <Reading
              sensor={SENSOR.frost}
              text={(v) => `${num((v as { celsius: number }).celsius)} °C`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              icon={<Sprout className="size-4" />}
              onClick={() => press(() => SENSOR.ripe.set({ brix: 13, at: Date.now() }))}
            >
              {t('Site.Farm.Automations.Ripe.Action')}
            </Button>
            <Reading
              sensor={SENSOR.ripe}
              text={(v) => `${num((v as { brix: number }).brix)} °Brix`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
