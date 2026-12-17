import { Button, cn, Dropdown } from '@apds/ui';
import { Check, Languages } from 'lucide-react';
import { useLocale } from './context';
import { LOCALES, type Locale } from './locale';
import { useUiT } from './ui-messages';

export type SwitcherVariant = 'toggle' | 'dropdown' | 'segmented';

export interface LanguageSwitcherProps {
  variant?: SwitcherVariant;
  className?: string;
}

export function LanguageSwitcher({ variant = 'toggle', className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();
  const t = useUiT();
  const name = (l: Locale) => t(l === 'fr' ? 'switcher.fr' : 'switcher.en');
  const short = (l: Locale) => t(l === 'fr' ? 'switcher.short.fr' : 'switcher.short.en');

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
    return (
      <fieldset
        aria-label={t('switcher.label')}
        className={cn(
          'm-0 inline-flex rounded-apds-sm border border-line bg-panel p-0.5 min-w-0',
          className,
        )}
      >
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={l === locale}
            onClick={() => setLocale(l)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-apds-sm px-3 py-1.5 text-sm font-medium transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-acc',
              l === locale ? 'bg-acc text-acc-fg' : 'text-mute hover:bg-fg/10 hover:text-fg',
            )}
          >
            {l === locale ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Languages className="size-4" aria-hidden />
            )}
            {short(l)}
          </button>
        ))}
      </fieldset>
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
      aria-label={t('switcher.switchTo', { language: name(other) })}
    >
      {short(other)}
    </Button>
  );
}
