/**
 * ColorCustomizer.tsx: the "Custom colours" panel of the Appearance settings.
 *
 * Context: a skin sets every colour, and this panel lets a person change any of them: the primary
 * colour first, then the surfaces, text, status colours and the chart palette. It edits the mode
 * the page is showing now (light or dark), because the two modes keep separate colours.
 * What it implements: one colour input per role, showing the colour the page uses right now, a
 * reset for each colour that was changed, and a reset for the whole mode. Changes are written to
 * the theme store, which saves them and updates the page at once.
 * Gotcha: the panel is closed by default (a native details element), so the Appearance page stays
 * short. It needs the document, so it shows nothing on the server.
 */

import type { MessageKey, useTokensT } from './catalog';
import { COLOR_ROLES, type ColorRole, probeColors } from './customColors';
import { ResetIcon } from './icons';
import { useTheme } from './react';

type Tr = ReturnType<typeof useTokensT>;

const ROLE_KEY: Record<ColorRole, MessageKey> = {
  primary: 'Tokens.Color.Primary',
  background: 'Tokens.Color.Background',
  surface: 'Tokens.Color.Surface',
  surface2: 'Tokens.Color.Surface2',
  border: 'Tokens.Color.Border',
  text: 'Tokens.Color.Text',
  muted: 'Tokens.Color.Muted',
  focus: 'Tokens.Color.Focus',
  ok: 'Tokens.Color.Ok',
  warn: 'Tokens.Color.Warn',
  danger: 'Tokens.Color.Danger',
  info: 'Tokens.Color.Info',
  chart1: 'Tokens.Color.Chart1',
  chart2: 'Tokens.Color.Chart2',
  chart3: 'Tokens.Color.Chart3',
  chart4: 'Tokens.Color.Chart4',
  chart5: 'Tokens.Color.Chart5',
  chart6: 'Tokens.Color.Chart6',
  chart7: 'Tokens.Color.Chart7',
  chart8: 'Tokens.Color.Chart8',
};

const control =
  'inline-flex min-h-[var(--ap-touch)] items-center justify-center gap-2 border-[length:var(--ap-border-width)] border-solid border-[var(--ap-border)] bg-[var(--ap-surface-fill)] text-[var(--ap-text)] text-[length:var(--ap-text-sm)] rounded-[var(--ap-radius-md)] px-3 py-2 cursor-pointer transition-colors duration-[var(--ap-dur-fast)] hover:bg-[var(--ap-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-focus)] active:bg-[var(--ap-press)]';

export function ColorCustomizer({ tr }: { tr: Tr }) {
  const theme = useTheme();
  const mode = theme.resolvedMode;
  const stored = theme.custom[mode];
  // Probed on every render (the editor re-renders only when the theme changes), so an unset colour
  // always shows what the page currently uses.
  const current = typeof document === 'undefined' ? null : probeColors(document);

  const setColor = (role: ColorRole, value?: string) => {
    const next = { ...stored };
    if (value) next[role] = value;
    else delete next[role];
    theme.set({ custom: { ...theme.custom, [mode]: next } });
  };

  const resetAll = () => theme.set({ custom: { ...theme.custom, [mode]: {} } });

  return (
    <details className="flex flex-col gap-3 rounded-[var(--ap-radius-md)] border-[length:var(--ap-border-width)] border-solid border-[var(--ap-border)] p-3">
      <summary className="flex min-h-[var(--ap-touch)] cursor-pointer items-center text-[length:var(--ap-text-sm)] font-medium text-[var(--ap-text)]">
        {tr('Tokens.Colors.Title')}
      </summary>
      <div className="flex flex-col gap-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[length:var(--ap-text-sm)] text-[var(--ap-text-muted)]">
            {tr(mode === 'dark' ? 'Tokens.Colors.Dark' : 'Tokens.Colors.Light')}
          </span>
          <button type="button" className={control} onClick={resetAll}>
            <ResetIcon />
            {tr('Tokens.Colors.ResetAll')}
          </button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-2">
          {COLOR_ROLES.map((role) => {
            const label = tr(ROLE_KEY[role]);
            const value = stored[role] ?? current?.[role] ?? '';
            return (
              <div
                key={role}
                className="flex flex-wrap items-center gap-2 text-[length:var(--ap-text-sm)]"
              >
                <input
                  type="color"
                  aria-label={label}
                  value={value}
                  onChange={(e) => setColor(role, e.target.value)}
                  className="size-9 cursor-pointer rounded-[var(--ap-radius-sm)] border-0 bg-transparent p-0"
                />
                <span className="min-w-0 flex-1 break-words">{label}</span>
                {stored[role] ? (
                  <button type="button" className={control} onClick={() => setColor(role)}>
                    <ResetIcon />
                    {tr('Tokens.Colors.Reset')}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}
