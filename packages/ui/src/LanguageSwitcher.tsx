/**
 * LanguageSwitcher.tsx: the control that lets a visitor switch between French and English
 *
 * Context: Blue Design is bilingual (fr first, en second) and every app shows this control in its
 * header or settings. It reads and writes the current language through the I18nProvider, so
 * a change here re-renders the whole app in the other language at once.
 * What it renders, in three shapes chosen by the `variant` prop: "toggle" (a ghost button that
 * shows the other language's short name, the default), "dropdown" (a menu with a check beside
 * the current language) and "segmented" (a SegmentedControl with both languages).
 * All visible labels and the aria labels come from the ui-messages catalog, so nothing is hardcoded.
 * Gotcha: the toggle button sets `lang` on the element to the target language, so screen readers
 * pronounce the label in that language.
 */

import { LOCALES, type Locale, useLocale } from '@blue-design/i18n/core';
import { Check, Languages } from 'lucide-react';
import { Button } from './Button';
import { useUiT } from './catalog';
import { Dropdown } from './Dropdown';
import { SegmentedControl } from './SegmentedControl';

export type SwitcherVariant = 'toggle' | 'dropdown' | 'segmented';

export interface LanguageSwitcherProps {
  variant?: SwitcherVariant;
  className?: string;
}

export function LanguageSwitcher({ variant = 'toggle', className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();
  const t = useUiT();
  const name = (l: Locale) =>
    t(l === 'fr' ? 'Ui.LanguageSwitcher.French.Label' : 'Ui.LanguageSwitcher.English.Label');
  const short = (l: Locale) =>
    t(l === 'fr' ? 'Ui.LanguageSwitcher.French.Short' : 'Ui.LanguageSwitcher.English.Short');

  if (variant === 'dropdown') {
    return (
      <div className={className}>
        <Dropdown
          label={name(locale)}
          icon={<Languages className="size-4" aria-hidden />}
          align="right"
          items={LOCALES.map((l) => ({
            id: l,
            label: name(l),
            icon:
              l === locale ? <Check className="size-4" aria-hidden /> : <span className="size-4" />,
            onSelect: () => setLocale(l),
          }))}
        />
      </div>
    );
  }

  if (variant === 'segmented') {
    // Shares the SegmentedControl look and keys (radio group, arrows choose) with every period picker.
    return (
      <SegmentedControl<Locale>
        label={t('Ui.LanguageSwitcher.Label')}
        className={className}
        value={locale}
        onChange={setLocale}
        options={LOCALES.map((l) => ({
          value: l,
          label: short(l),
          title: name(l),
          icon:
            l === locale ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Languages className="size-4" aria-hidden />
            ),
        }))}
      />
    );
  }

  const other: Locale = locale === 'fr' ? 'en' : 'fr';
  return (
    <Button
      variant="ghost"
      className={className}
      icon={<Languages className="size-4" aria-hidden />}
      onClick={() => setLocale(other)}
      lang={other}
      // The accessible name must contain the visible text (WCAG 2.5.3), so the short code leads the label.
      aria-label={`${short(other)}: ${t('Ui.LanguageSwitcher.SwitchTo.Label', { language: name(other) })}`}
    >
      {short(other)}
    </Button>
  );
}
