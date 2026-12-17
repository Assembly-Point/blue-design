import { useTheme } from '@apds/tokens';
import { Moon, Sun } from 'lucide-react';
import { Button } from './Button';

/** Light/dark switch. A thin view over the one theme store in @apds/tokens. */
export function ThemeToggle() {
  const { resolvedMode, setMode } = useTheme();
  const dark = resolvedMode === 'dark';
  return (
    <Button
      variant="ghost"
      onClick={() => setMode(dark ? 'light' : 'dark')}
      icon={dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    />
  );
}
