/**
 * ThemeToggle.tsx: the light and dark switch button placed in the app header or settings.
 *
 * Where it lives: packages/ui, a thin view over the single theme store in @blue-design/tokens.
 * It does not keep its own state, so every toggle and every app stays in sync.
 *
 * What it gives you: <ThemeToggle /> shows a moon in light mode and a sun in dark mode, and
 * its aria-label says which theme a click will switch to. It reads the resolved mode, so
 * a "system" preference resolves to the real light or dark value first.
 *
 * Worth knowing: as a ghost Button it follows the same icon-only rule (aria-label needed).
 */
import { useTheme } from '@blue-design/tokens';
import { Moon, Sun } from 'lucide-react';
import { Button } from './Button';

/** Accessible names for the switch, passed in by the app so they can be translated. */
export interface ThemeToggleLabels {
  toLight: string;
  toDark: string;
}

const DEFAULT_LABELS: ThemeToggleLabels = {
  toLight: 'Switch to light theme',
  toDark: 'Switch to dark theme',
};

/** Light/dark switch. A thin view over the one theme store in @blue-design/tokens. */
export function ThemeToggle({ labels = DEFAULT_LABELS }: { labels?: ThemeToggleLabels }) {
  const { resolvedMode, setMode } = useTheme();
  const dark = resolvedMode === 'dark';
  return (
    <Button
      variant="ghost"
      onClick={() => setMode(dark ? 'light' : 'dark')}
      icon={dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      aria-label={dark ? labels.toLight : labels.toDark}
    />
  );
}
