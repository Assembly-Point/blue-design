/**
 * RuleForm.tsx: the fields of the "New rule" dialog. The form is plain state; formToRule() turns it
 * into a candidate rule that parseRule() then validates, so the form and the model cannot disagree.
 * The command picker lists only palette commands, so a rule can run nothing else.
 * The fields are the shared Input, Select and Checkbox, so the dialog matches every other form.
 */
import { Checkbox, Input, Select } from '@blue-design/ui';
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

export function RuleForm({ lang, form, onChange, commandIds, error }: Props) {
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => onChange({ ...form, [k]: v });
  return (
    <div className="flex flex-col gap-4">
      <Input
        label={t('Automations.Rule.Name', lang)}
        value={form.name}
        onChange={(e) => set('name', e.target.value)}
      />

      <Select
        label={t('Automations.Trigger.Kind', lang)}
        value={form.triggerKind}
        onChange={(e) => set('triggerKind', e.target.value as FormState['triggerKind'])}
        options={[
          { value: 'schedule', label: t('Automations.Trigger.Schedule', lang) },
          { value: 'data', label: t('Automations.Trigger.Data', lang) },
        ]}
      />

      {form.triggerKind === 'schedule' && (
        <>
          <Select
            label={t('Automations.Trigger.Mode', lang)}
            value={form.mode}
            onChange={(e) => set('mode', e.target.value as FormState['mode'])}
            options={[
              { value: 'interval', label: t('Automations.Trigger.Interval', lang) },
              { value: 'daily', label: t('Automations.Trigger.Daily', lang) },
            ]}
          />
          {form.mode === 'interval' ? (
            <Input
              label={t('Automations.Trigger.Minutes', lang)}
              type="number"
              min={1}
              max={1440}
              value={form.minutes}
              onChange={(e) => set('minutes', e.target.value)}
            />
          ) : (
            <Input
              label={t('Automations.Trigger.Time', lang)}
              value={form.time}
              onChange={(e) => set('time', e.target.value)}
            />
          )}
        </>
      )}

      {form.triggerKind === 'data' && (
        <>
          <Input
            label={t('Automations.Trigger.Key', lang)}
            value={form.key}
            onChange={(e) => set('key', e.target.value)}
          />
          <Checkbox
            label={t('Automations.Trigger.Prefix', lang)}
            checked={form.prefix}
            onChange={(checked) => set('prefix', checked)}
          />
        </>
      )}

      <Select
        label={t('Automations.Action.Kind', lang)}
        value={form.actionKind}
        onChange={(e) => set('actionKind', e.target.value as FormState['actionKind'])}
        options={[
          { value: 'notify', label: t('Automations.Action.Notify', lang) },
          { value: 'command', label: t('Automations.Action.Command', lang) },
        ]}
      />

      {form.actionKind === 'command' ? (
        <Select
          label={t('Automations.Action.CommandId', lang)}
          value={form.commandId}
          onChange={(e) => set('commandId', e.target.value)}
          placeholder="-"
          options={commandIds.map((id) => ({ value: id, label: id }))}
        />
      ) : (
        <>
          <Input
            label={t('Automations.Action.Title', lang)}
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
          />
          <Input
            label={t('Automations.Action.Body', lang)}
            value={form.body}
            onChange={(e) => set('body', e.target.value)}
          />
        </>
      )}

      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
