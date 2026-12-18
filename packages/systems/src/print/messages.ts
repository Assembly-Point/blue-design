/**
 * messages.ts: the French and English words of the label preview.
 *
 * Context: every word the person reads comes from a catalog, so the preview reads in both languages.
 * What it implements: one registered catalog, 'systems.print', and the hook usePrintT(lang) that returns t().
 * Gotcha: the size line takes {width} and {height} in millimetres.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';

export const printMessages = registerCatalog(
  'systems.print',
  defineMessages(
    {
      'Print.Label.Preview': 'Aperçu de l’étiquette',
      'Print.Label.Empty': 'Aucun texte à imprimer pour le moment',
      'Print.Label.Size': '{width} × {height} mm',
      'Print.Label.Print.Action': 'Imprimer',
      'Print.Label.Printing': 'Impression en cours…',
    },
    {
      'Print.Label.Preview': 'Label preview',
      'Print.Label.Empty': 'No text to print yet',
      'Print.Label.Size': '{width} × {height} mm',
      'Print.Label.Print.Action': 'Print',
      'Print.Label.Printing': 'Printing…',
    },
  ),
);

export type PrintMsgKey = keyof typeof printMessages.fr;

export const { useT: usePrintT } = createI18n(printMessages);
