import { Moon, Sun } from 'lucide-react';
import { Button } from './Button';
import { useTheme } from './theme';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <Button
      variant="ghost"
      onClick={toggle}
      icon={theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    />
  );
}
