import { Button, Input, Switch } from '@blue-design/ui';
import { Scale } from 'lucide-react';
import { Ds } from '../farm/xray';
import { useFieldT } from './catalog.field';
import { ALERT_IDS, type AlertId, setFarm, useFarmSettings } from './farmPrefs';
import { setPreferences, useProfileData } from './profileStore';

// The farm part of the grower profile: farm name, weight unit and the harvest alerts.
// The unit is the profile's own `units` preference, so every page that prints a weight follows it.

const ALERT_KEYS = {
  ripe: 'Demo.Grower.Alerts.Ripe.Label',
  frost: 'Demo.Grower.Alerts.Frost.Label',
  rain: 'Demo.Grower.Alerts.Rain.Label',
  timer: 'Demo.Grower.Alerts.Timer.Label',
} as const satisfies Record<AlertId, string>;

export function FarmSettingsCard() {
  const t = useFieldT();
  const { farm, alerts } = useFarmSettings();
  const { preferences } = useProfileData();

  return (
    <section
      aria-label={t('Demo.Grower.Farm.Title')}
      className="flex flex-col gap-4 rounded-blue-design border border-line bg-panel p-4"
    >
      <h2 className="m-0 text-base font-semibold">{t('Demo.Grower.Farm.Title')}</h2>
      <Ds name="Input">
        <Input
          label={t('Demo.Grower.Farm.Name.Label')}
          value={farm}
          maxLength={60}
          onChange={(e) => setFarm({ farm: e.target.value })}
        />
      </Ds>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t('Demo.Grower.Units.Label')}</span>
        <div
          role="group"
          aria-label={t('Demo.Grower.Units.Label')}
          className="flex flex-wrap gap-1"
        >
          {(['metric', 'imperial'] as const).map((u) => (
            <Button
              key={u}
              variant={preferences.units === u ? 'primary' : 'ghost'}
              aria-pressed={preferences.units === u}
              icon={<Scale aria-hidden className="size-4" />}
              onClick={() => setPreferences({ units: u })}
            >
              {t(u === 'metric' ? 'Demo.Grower.Units.Kg.Action' : 'Demo.Grower.Units.Lb.Action')}
            </Button>
          ))}
        </div>
      </div>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 p-0 text-sm font-medium">{t('Demo.Grower.Alerts.Title')}</legend>
        {ALERT_IDS.map((id) => (
          <div key={id} className="flex items-center justify-between gap-3 text-sm">
            <span>{t(ALERT_KEYS[id])}</span>
            <Ds name="Switch">
              <Switch
                label={t(ALERT_KEYS[id])}
                checked={alerts[id]}
                onChange={(next) => setFarm({ alerts: { ...alerts, [id]: next } })}
              />
            </Ds>
          </div>
        ))}
      </fieldset>
    </section>
  );
}
