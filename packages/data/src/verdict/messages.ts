/**
 * messages.ts: the French and English words of the verdict panel.
 *
 * Context: VerdictPanel.tsx reads its labels through useVerdictT(). The issue sentences come from the app.
 * Gotcha: counts use the plural form of the formatter; fr and en must have the same keys.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const verdictMessages = registerCatalog(
  'data.verdict',
  defineMessages(
    {
      'Data.Verdict.Ok.Title': 'Tout est en ordre',
      'Data.Verdict.Caution.Title': 'À vérifier',
      'Data.Verdict.Bad.Title': 'À corriger',
      'Data.Verdict.Errors.Count': '{n, plural, one {# erreur} other {# erreurs}}',
      'Data.Verdict.Warnings.Count': '{n, plural, one {# avertissement} other {# avertissements}}',
      'Data.Verdict.Infos.Count': '{n, plural, one {# note} other {# notes}}',
      'Data.Verdict.Empty': 'Aucun problème trouvé',
      'Data.Verdict.List.Label': 'Problèmes trouvés',
      'Data.Verdict.Severity.Error.Label': 'Erreur',
      'Data.Verdict.Severity.Warning.Label': 'Avertissement',
      'Data.Verdict.Severity.Info.Label': 'Note',
      'Data.Verdict.Fix.Action': 'Corriger',
      'Data.Verdict.FixAll.Action': 'Tout corriger',
    },
    {
      'Data.Verdict.Ok.Title': 'All good',
      'Data.Verdict.Caution.Title': 'Worth a look',
      'Data.Verdict.Bad.Title': 'Needs fixing',
      'Data.Verdict.Errors.Count': '{n, plural, one {# error} other {# errors}}',
      'Data.Verdict.Warnings.Count': '{n, plural, one {# warning} other {# warnings}}',
      'Data.Verdict.Infos.Count': '{n, plural, one {# note} other {# notes}}',
      'Data.Verdict.Empty': 'No issues found',
      'Data.Verdict.List.Label': 'Issues found',
      'Data.Verdict.Severity.Error.Label': 'Error',
      'Data.Verdict.Severity.Warning.Label': 'Warning',
      'Data.Verdict.Severity.Info.Label': 'Note',
      'Data.Verdict.Fix.Action': 'Fix',
      'Data.Verdict.FixAll.Action': 'Fix all',
    },
  ),
);

export const { useT: useVerdictT } = createI18n(verdictMessages);
