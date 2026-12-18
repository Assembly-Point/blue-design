/**
 * templates.ts: the starting rules offered on the Automations page.
 *
 * Where it lives: packages/automations, read by RulesPage.tsx.
 * Problem: an empty "New rule" form asks a newcomer to design a rule from nothing.
 * What it does: each template is a sentence plus a form prefill. Clicking one opens the New rule dialog with
 * the fields filled, so the person only adjusts what they want. The prefill goes through formToRule and
 * parseRule like any hand-made rule, so a template can never create an invalid one.
 * Gotcha: a template that needs a command id leaves it empty (the picker lists only registered commands).
 */
import { type AutoLang, t } from './i18n';
import { emptyForm, type FormState } from './RuleForm';

export type TemplateId = 'morning' | 'break' | 'data' | 'command';

export const TEMPLATE_IDS: TemplateId[] = ['morning', 'break', 'data', 'command'];

/** The sentence shown on the card, which is also the rule's starting name. */
export const templateTitle = (id: TemplateId, lang: AutoLang): string =>
  t(
    `Automations.Template.${id === 'morning' ? 'Morning' : id === 'break' ? 'Break' : id === 'data' ? 'Data' : 'Command'}`,
    lang,
  );

/** The dialog form for a template, in the page language. */
export function templateForm(id: TemplateId, lang: AutoLang): FormState {
  const base = { ...emptyForm(), name: templateTitle(id, lang) };
  switch (id) {
    case 'morning':
      return {
        ...base,
        mode: 'daily',
        time: '08:00',
        title: t('Automations.Template.Morning.Notify', lang),
      };
    case 'break':
      return {
        ...base,
        mode: 'interval',
        minutes: '30',
        title: t('Automations.Template.Break.Notify', lang),
      };
    case 'data':
      return {
        ...base,
        triggerKind: 'data',
        key: 'blue-design.',
        prefix: true,
        title: t('Automations.Template.Data.Notify', lang),
      };
    case 'command':
      return { ...base, mode: 'daily', time: '09:00', actionKind: 'command' };
  }
}
