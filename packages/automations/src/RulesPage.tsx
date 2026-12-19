/**
 * RulesPage.tsx: the Automations page, laid out like Blue List's: a header with the active count and the
 * New rule button, tabs (Rules and Run log, kept in the URL as ?tab=log), a row of templates, and one card
 * per rule drawn as trigger then action nodes. Cards keep the enable switch, test run and delete with Undo;
 * the "New rule" dialog picks the trigger and the action, and a template opens it already filled.
 * Actions only offer commands from the palette registry, so a rule can never name a missing command.
 */
import { registry } from '@blue-design/commands';
import { toasts } from '@blue-design/feedback';
import { Button, Dialog, EmptyState, Switch } from '@blue-design/ui';
import { Check, History, ListChecks, Pencil, Play, Plus, Trash2, X, Zap } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { formFromRule } from './form-from-rule';
import { type AutoLang, t } from './i18n';
import { type Action, type LogEntry, parseRule, type Rule, type Trigger } from './model';
import { actionStep, RuleChain, triggerStep } from './RuleChain';
import { emptyForm, type FormState, formToRule, RuleForm } from './RuleForm';
import { createLiveRunner } from './start';
import { readLog, readRules, writeRules } from './store';
import { TEMPLATE_IDS, type TemplateId, templateForm, templateTitle } from './templates';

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

type Tab = 'rules' | 'log';

/** The open tab lives in the URL (?tab=log), so a link restores it. */
const readTab = (): Tab =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('tab') === 'log'
    ? 'log'
    : 'rules';

function writeTab(tab: Tab) {
  const url = new URL(window.location.href);
  if (tab === 'log') url.searchParams.set('tab', 'log');
  else url.searchParams.delete('tab');
  window.history.replaceState(null, '', url);
}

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

  const [tab, setTab] = useState<Tab>(readTab);
  const openTab = (next: Tab) => {
    setTab(next);
    writeTab(next);
  };
  const [creating, setCreating] = useState(false);
  // The id of the rule being edited, or null when the dialog creates a new one.
  const [editingId, setEditingId] = useState<string | null>(null);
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
    if (editingId) {
      // Keep the rule's id, on/off state and notification level; only what the form shows changes.
      const old = readRules().find((r) => r.id === editingId);
      if (!old) {
        setError(t('Automations.Error.Invalid', lang));
        return;
      }
      const next: Rule = { ...parsed.rule, id: old.id, enabled: old.enabled };
      if (next.action.kind === 'notify' && old.action.kind === 'notify') {
        next.action = { ...next.action, level: old.action.level };
      }
      save(readRules().map((r) => (r.id === old.id ? next : r)));
    } else {
      save([...readRules(), parsed.rule]);
    }
    setForm(emptyForm());
    setError(null);
    setEditingId(null);
    setCreating(false);
  }

  function openEdit(rule: Rule) {
    setForm(formFromRule(rule));
    setError(null);
    setEditingId(rule.id);
    setCreating(true);
  }

  function openNew(next: FormState = emptyForm()) {
    setForm(next);
    setError(null);
    setEditingId(null);
    setCreating(true);
  }

  function fromTemplate(id: TemplateId) {
    openNew(templateForm(id, lang));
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
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
      <header className="flex flex-wrap items-center gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-xl"
          style={{
            background: 'color-mix(in srgb, var(--ap-accent) 18%, transparent)',
            color: 'var(--ap-accent)',
          }}
        >
          <Zap className="size-5" aria-hidden />
        </span>
        <h1 className="m-0 text-2xl font-semibold">{t('Automations.Page.Title', lang)}</h1>
        <span className="rounded-full border border-line px-2.5 py-0.5 text-sm text-mute">
          {rules.filter((r) => r.enabled).length} {t('Automations.Active.Label', lang)}
        </span>
        <span className="ml-auto">
          <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => openNew()}>
            {t('Automations.Rule.New', lang)}
          </Button>
        </span>
      </header>

      <div role="tablist" className="flex gap-1 border-b border-line">
        {(
          [
            ['rules', ListChecks, t('Automations.Tab.Rules', lang)],
            ['log', History, t('Automations.Log.Title', lang)],
          ] as const
        ).map(([id, Icon, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => openTab(id)}
            className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold ${
              tab === id
                ? 'border-acc text-fg'
                : 'border-transparent text-mute hover:text-fg active:bg-ap-press'
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === 'rules' && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="m-0 text-sm font-semibold text-mute">
              {t('Automations.Templates.Title', lang)}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
              {TEMPLATE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => fromTemplate(id)}
                  className="flex flex-col items-start gap-3 rounded-blue-design border border-line bg-panel p-4 text-left hover:border-acc active:bg-acc/5"
                >
                  <RuleChain
                    trigger={id === 'data' ? 'data' : 'schedule'}
                    action={id === 'command' ? 'command' : 'notify'}
                  />
                  <span className="max-w-full whitespace-normal break-words text-sm font-medium">
                    {templateTitle(id, lang)}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            {rules.length === 0 && (
              <EmptyState
                title={t('Automations.Rules.Empty', lang)}
                icon={<Zap aria-hidden size={24} />}
                action={{
                  label: t('Automations.Rule.New', lang),
                  icon: <Plus className="size-4" />,
                  onClick: () => openNew(),
                }}
              />
            )}
            {rules.map((rule) => {
              const last = log.find((e) => e.ruleId === rule.id);
              return (
                <article
                  key={rule.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-blue-design border border-line bg-panel p-4"
                  style={{ opacity: rule.enabled ? 1 : 0.6 }}
                >
                  <div className="flex min-w-0 flex-1 basis-72 flex-col gap-2">
                    <h2 className="m-0 break-words text-base font-semibold">{rule.name}</h2>
                    <RuleChain
                      trigger={triggerStep(rule.trigger)}
                      action={actionStep(rule.action)}
                      triggerLabel={describeTrigger(rule.trigger, lang)}
                      actionLabel={describeAction(rule.action, lang)}
                    />
                    <p className="m-0 flex items-center gap-2 text-xs text-mute">
                      <span
                        className="size-2 rounded-full"
                        style={{
                          background: !last
                            ? 'var(--ap-border)'
                            : last.ok
                              ? 'var(--ap-ok)'
                              : 'var(--ap-danger)',
                        }}
                      />
                      {last
                        ? `${t('Automations.Rule.LastRun', lang)}: ${new Date(last.at).toLocaleTimeString(lang)}`
                        : t('Automations.Rule.NeverRun', lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Switch
                      checked={rule.enabled}
                      onChange={(v) => toggle(rule, v)}
                      label={`${t('Automations.Rule.Enabled', lang)}: ${rule.name}`}
                    />
                    <Button
                      variant="ghost"
                      icon={<Play className="size-4" />}
                      aria-label={`${t('Automations.Rule.Test', lang)}: ${rule.name}`}
                      onClick={() => testRun(rule)}
                    />
                    <Button
                      variant="ghost"
                      icon={<Pencil className="size-4" />}
                      aria-label={`${t('Automations.Rule.Edit', lang)}: ${rule.name}`}
                      onClick={() => openEdit(rule)}
                    />
                    <Button
                      variant="ghost"
                      icon={<Trash2 className="size-4" />}
                      aria-label={`${t('Automations.Rule.Delete', lang)}: ${rule.name}`}
                      onClick={() => remove(rule)}
                    />
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {tab === 'log' && (
        <section className="flex flex-col gap-2">
          {log.length === 0 && (
            <EmptyState
              title={t('Automations.Log.Empty', lang)}
              icon={<History aria-hidden size={24} />}
            />
          )}
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {log.slice(0, 50).map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-blue-design border border-line bg-panel px-4 py-3 text-sm"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: e.ok ? 'var(--ap-ok)' : 'var(--ap-danger)' }}
                  role="img"
                  aria-label={
                    e.ok ? t('Automations.Log.Ok', lang) : t('Automations.Log.Error', lang)
                  }
                />
                <span className="font-semibold">{e.ruleName}</span>
                <span className="text-mute">{new Date(e.at).toLocaleTimeString(lang)}</span>
                <span className="text-mute">{e.trigger}</span>
                <span className="min-w-0 basis-full break-words text-mute sm:basis-auto">
                  {e.message}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        title={t(editingId ? 'Automations.Rule.EditTitle' : 'Automations.Rule.New', lang)}
        footer={
          <>
            <Button
              variant="ghost"
              icon={<X size={14} aria-hidden />}
              onClick={() => setCreating(false)}
            >
              {t('Automations.Rule.Cancel', lang)}
            </Button>
            <Button variant="primary" icon={<Check size={14} aria-hidden />} onClick={create}>
              {t('Automations.Rule.Save', lang)}
            </Button>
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
