/**
 * CloseButton.tsx: the one close (X) button of Blue Design.
 *
 * Where it lives: packages/ui. Use it for every "close this panel, popup or notice" control, so they
 * all look, size and behave the same: a ghost square Button with the same X.
 *
 * Worth knowing: its accessible name defaults to French or English from `<html lang>` (ui cannot
 * import @blue-design/i18n); pass label for other languages.
 */
import { X } from 'lucide-react';
import { Button, type ButtonProps } from './Button';

export interface CloseButtonProps extends Omit<ButtonProps, 'icon' | 'children' | 'variant'> {
  /** Accessible name and tooltip. */
  label?: string;
}

export function defaultCloseLabel(): string {
  if (typeof document === 'undefined') return 'Close';
  return document.documentElement.lang.toLowerCase().startsWith('fr') ? 'Fermer' : 'Close';
}

export function CloseButton({
  label = defaultCloseLabel(),
  size = 'sm',
  ...rest
}: CloseButtonProps) {
  return (
    <Button
      variant="ghost"
      size={size}
      icon={<X className="size-4" aria-hidden="true" />}
      aria-label={label}
      title={label}
      {...rest}
    />
  );
}
