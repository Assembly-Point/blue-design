/**
 * RulesPage.tsx: the Automations page. Lists rules (enable switch, test run, delete with Undo), a
 * "New rule" dialog that picks the trigger and the action, and the run log.
 * Actions only offer commands from the palette registry, so a rule can never name a missing command.
 */
import { registry } from '@blue-design/commands';
import { toasts } from '@blue-design/feedback';
import { Button, Dialog, EmptyState, Switch } from '@blue-design/ui';
import { useState, useSyncExternalStore } from 'react';
import { type AutoLang, t } from './i18n';
import { type Action, type LogEntry, parseRule, type Rule, type Trigger } from './model';
import { emptyForm, type FormState, formToRule, RuleForm } from './RuleForm';
import { createLiveRunner } from './start';
import { readLog, readRules, writeRules } from './store';

const runner = createLiveRunner();

export function describeTrigger(tr: Trigger, lang: AutoLang): string {
  if (tr.kind === 'data')
    return `${t('Automations.Trigger.Data', lang)}: ${tr.key}${tr.prefix ? '*' : ''}`;
  if (tr.mode === 'interval')
    return `${t('Automations.Trigger.Schedule', lang)}: ${tr.minutes} min`;
  return `${t('Automations.Trigger.Schedule', lang)}: ${tr.time}`;
}

export function describeAction(a: Action, lang: AutoLang): string {
  if (a.kind === 'command') return `${t('Automations.Action.Command', lang)}: ${a.commandId}`;
  return `${t('Automations.Action.Notify', lang)}: ${a.title}`;
}

const newId = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function RulesPage({ lang }: { lang: AutoLang }) {
  // Storage is the source of truth; `rev` bumps after every write in this tab so the page re-reads it.
  const [rev, setRev] = useState(0);
  const bump = () => setRev((n) => n + 1);
  useSyncExternalStore(
    (fn) => {
      window.addEventListener('storage', fn);
      return () => window.removeEventListener('storage', fn);
    },
    () => rev,
    () => 0,
  );
  const rules = readRules();
  const log: LogEntry[] = readLog();
  const commandIds = registry.list().map((c) => c.id);

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const save = (next: Rule[]) => {
    writeRules(next);
    bump();
  };

  function create() {
    const parsed = parseRule(formToRule(form, newId));
    if (!parsed.ok) {
      setError(t('Automations.Error.Invalid', lang));
      return;
    }
    save([...readRules(), parsed.rule]);
    setForm(emptyForm());
    setError(null);
    setCreating(false);
  }

  function toggle(rule: Rule, enabled: boolean) {
    save(readRules().map((r) => (r.id === rule.id ? { ...r, enabled } : r)));
  }

  function remove(rule: Rule) {
    const before = readRules();
    save(before.filter((r) => r.id !== rule.id));
    toasts.show({
      title: `${t('Automations.Rule.Deleted', lang)}: ${rule.name}`,
      action: { label: t('Automations.Rule.Undo', lang), icon: 'undo', run: () => save(before) },
    });
  }

  function testRun(rule: Rule) {
    runner.testRun(rule.id);
    bump();
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t('Automations.Page.Title', lang)}</h1>
          <p className="text-sm opacity-80">{t('Automations.Page.Intro', lang)}</p>
        </div>
        <Button onClick={() => setCreating(true)}>{t('Automations.Rule.New', lang)}</Button>
      </header>

      <section className="flex flex-col gap-2">
        {rules.length === 0 && (
          <EmptyState
            title={t('Automations.Rules.Empty', lang)}
            action={{ label: t('Automations.Rule.New', lang), onClick: () => setCreating(true) }}
          />
        )}
        {rules.map((rule) => (
          <article
            key={rule.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
          >
            <div className="min-w-0">
              <h2 className="break-words font-medium">{rule.name}</h2>
              <p className="break-words text-sm opacity-80">
                {describeTrigger(rule.trigger, lang)} → {describeAction(rule.action, lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Switch
                checked={rule.enabled}
                onChange={(v) => toggle(rule, v)}
                label={`${t('Automations.Rule.Enabled', lang)}: ${rule.name}`}
              />
              <Button variant="ghost" onClick={() => testRun(rule)}>
                {t('Automations.Rule.Test', lang)}
              </Button>
              <Button variant="ghost" onClick={() => remove(rule)}>
                {t('Automations.Rule.Delete', lang)}
              </Button>
            </div>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t('Automations.Log.Title', lang)}</h2>
        {log.length === 0 && <p className="opacity-70">{t('Automations.Log.Empty', lang)}</p>}
        <ol className="flex flex-col gap-1 text-sm">
          {log.slice(0, 50).map((e) => (
            <li key={e.id}>
              {new Date(e.at).toLocaleTimeString(lang)} · {e.ruleName} · {e.trigger} ·{' '}
              {e.ok ? t('Automations.Log.Ok', lang) : t('Automations.Log.Error', lang)} ·{' '}
              {e.message}
            </li>
          ))}
        </ol>
      </section>

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        title={t('Automations.Rule.New', lang)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              {t('Automations.Rule.Cancel', lang)}
            </Button>
            <Button onClick={create}>{t('Automations.Rule.Save', lang)}</Button>
          </>
        }
      >
        <RuleForm
          lang={lang}
          form={form}
          onChange={setForm}
          commandIds={commandIds}
          error={error}
        />
      </Dialog>
    </main>
  );
}
