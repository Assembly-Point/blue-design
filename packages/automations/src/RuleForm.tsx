/**
 * RuleForm.tsx: the fields of the "New rule" dialog. The form is plain state; formToRule() turns it
 * into a candidate rule that parseRule() then validates, so the form and the model cannot disagree.
 * The command picker lists only palette commands, so a rule can run nothing else.
 */
import { type AutoLang, t } from './i18n';
import type { Rule } from './model';

export interface FormState {
  name: string;
  triggerKind: 'schedule' | 'data';
  mode: 'interval' | 'daily';
  minutes: string;
  time: string;
  key: string;
  prefix: boolean;
  actionKind: 'command' | 'notify';
  commandId: string;
  title: string;
  body: string;
}

export const emptyForm = (): FormState => ({
  name: '',
  triggerKind: 'schedule',
  mode: 'interval',
  minutes: '60',
  time: '09:00',
  key: '',
  prefix: false,
  actionKind: 'notify',
  commandId: '',
  title: '',
  body: '',
});

/** Builds an unvalidated candidate rule from the form. parseRule() checks it. */
export function formToRule(f: FormState, id: () => string): Rule {
  const trigger =
    f.triggerKind === 'data'
      ? { kind: 'data' as const, key: f.key.trim(), prefix: f.prefix }
      : f.mode === 'interval'
        ? { kind: 'schedule' as const, mode: 'interval' as const, minutes: Number(f.minutes) }
        : { kind: 'schedule' as const, mode: 'daily' as const, time: f.time.trim() };
  const action =
    f.actionKind === 'command'
      ? { kind: 'command' as const, commandId: f.commandId }
      : {
          kind: 'notify' as const,
          level: 'info' as const,
          title: f.title.trim(),
          body: f.body.trim() || undefined,
        };
  return { id: id(), name: f.name.trim(), enabled: true, trigger, action } as Rule;
}

interface Props {
  lang: AutoLang;
  form: FormState;
  onChange: (f: FormState) => void;
  commandIds: string[];
  error: string | null;
}

const field = 'flex flex-col gap-1 text-sm';
const input = 'rounded-md border bg-transparent px-2 py-1.5';

export function RuleForm({ lang, form, onChange, commandIds, error }: Props) {
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...form, [k]: v });
  return (
    <div className="flex flex-col gap-4">
      <label className={field}>
        {t('Automations.Rule.Name', lang)}
        <input className={input} value={form.name} onChange={(e) => set('name', e.target.value)} />
      </label>

      <label className={field}>
        {t('Automations.Trigger.Kind', lang)}
        <select
          className={input}
          value={form.triggerKind}
          onChange={(e) => set('triggerKind', e.target.value as FormState['triggerKind'])}
        >
          <option value="schedule">{t('Automations.Trigger.Schedule', lang)}</option>
          <option value="data">{t('Automations.Trigger.Data', lang)}</option>
        </select>
      </label>

      {form.triggerKind === 'schedule' && (
        <>
          <label className={field}>
            {t('Automations.Trigger.Mode', lang)}
            <select
              className={input}
              value={form.mode}
              onChange={(e) => set('mode', e.target.value as FormState['mode'])}
            >
              <option value="interval">{t('Automations.Trigger.Interval', lang)}</option>
              <option value="daily">{t('Automations.Trigger.Daily', lang)}</option>
            </select>
          </label>
          {form.mode === 'interval' ? (
            <label className={field}>
              {t('Automations.Trigger.Minutes', lang)}
              <input
                type="number"
                min={1}
                max={1440}
                className={input}
                value={form.minutes}
                onChange={(e) => set('minutes', e.target.value)}
              />
            </label>
          ) : (
            <label className={field}>
              {t('Automations.Trigger.Time', lang)}
              <input
                className={input}
                value={form.time}
                onChange={(e) => set('time', e.target.value)}
              />
            </label>
          )}
        </>
      )}

      {form.triggerKind === 'data' && (
        <>
          <label className={field}>
            {t('Automations.Trigger.Key', lang)}
            <input
              className={input}
              value={form.key}
              onChange={(e) => set('key', e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.prefix}
              onChange={(e) => set('prefix', e.target.checked)}
            />
            {t('Automations.Trigger.Prefix', lang)}
          </label>
        </>
      )}

      <label className={field}>
        {t('Automations.Action.Kind', lang)}
        <select
          className={input}
          value={form.actionKind}
          onChange={(e) => set('actionKind', e.target.value as FormState['actionKind'])}
        >
          <option value="notify">{t('Automations.Action.Notify', lang)}</option>
          <option value="command">{t('Automations.Action.Command', lang)}</option>
        </select>
      </label>

      {form.actionKind === 'command' ? (
        <label className={field}>
          {t('Automations.Action.CommandId', lang)}
          <select
            className={input}
            value={form.commandId}
            onChange={(e) => set('commandId', e.target.value)}
          >
            <option value="">-</option>
            {commandIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <label className={field}>
            {t('Automations.Action.Title', lang)}
            <input
              className={input}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </label>
          <label className={field}>
            {t('Automations.Action.Body', lang)}
            <input
              className={input}
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
            />
          </label>
        </>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
