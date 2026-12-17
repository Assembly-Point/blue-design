import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

const initial = (): Theme =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';

export const useTheme = create<{ theme: Theme; toggle: () => void; set: (t: Theme) => void }>()(
  persist(
    (set, get) => ({
      theme: initial(),
      set: (theme) => set({ theme }),
      toggle: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    { name: 'apds:theme' },
  ),
);

/** Keeps <html data-theme> in step with the store. Call once at startup. */
export function initTheme(): void {
  const apply = (t: Theme) => {
    document.documentElement.dataset.theme = t;
  };
  apply(useTheme.getState().theme);
  useTheme.subscribe((s) => apply(s.theme));
}
