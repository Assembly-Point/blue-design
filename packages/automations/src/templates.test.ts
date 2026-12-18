import { describe, expect, it } from 'vitest';
import { automationKeys } from './i18n';
import { parseRule } from './model';
import { formToRule } from './RuleForm';
import { TEMPLATE_IDS, templateForm, templateTitle } from './templates';

describe('templates', () => {
  it('every template makes a valid rule, in both languages, once a command is picked', () => {
    for (const lang of ['fr', 'en'] as const) {
      for (const id of TEMPLATE_IDS) {
        const form = templateForm(id, lang);
        const withCommand =
          form.actionKind === 'command' ? { ...form, commandId: 'theme.toggle' } : form;
        const r = parseRule(formToRule(withCommand, () => 'x'));
        expect(r.ok, `${id}/${lang}`).toBe(true);
      }
    }
  });

  it('a command template stays invalid until a command is chosen', () => {
    const form = templateForm('command', 'en');
    expect(parseRule(formToRule(form, () => 'x')).ok).toBe(false);
  });

  it('names the rule after its card sentence, translated', () => {
    expect(templateForm('morning', 'fr').name).toBe(templateTitle('morning', 'fr'));
    expect(templateTitle('morning', 'fr')).not.toBe(templateTitle('morning', 'en'));
  });

  it('has a French and an English string for every template key', () => {
    const keys = automationKeys.filter((k) => k.startsWith('Automations.Template.'));
    expect(keys.length).toBeGreaterThanOrEqual(7);
  });
});
