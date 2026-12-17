/**
 * variants.tsx: the profile's design options (card and inline layouts) for the gallery
 *
 * Context: the team compares the profile card in the gallery and votes on it in the Vetos page. The
 * gallery needs a person to show, so this file uses a made-up sample profile and the default preferences.
 * What it implements: a small demo that keeps the profile and preferences in local state, and two
 * VariantMeta entries, one for the card layout and one for the inline layout. Edits made in the demo
 * update only that demo's state.
 * Gotcha: the sample name and email are invented placeholders, never a real person's details.
 */
import { useState } from 'react';
import type { VariantMeta } from '../kit';
import { defaultPreferences, type Profile, updatePreferences, updateProfile } from './model';
import { PreferencesForm, ProfileCard } from './Profile';

function Demo({ layout }: { layout: 'card' | 'inline' }) {
  const [data, setData] = useState({
    profile: { name: 'Ada Lovelace', email: 'ada@example.org', color: '#a371f7' } as Profile,
    preferences: defaultPreferences,
  });
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <ProfileCard
        layout={layout}
        profile={data.profile}
        onSignOut={() => undefined}
        onEdit={(patch) => {
          const r = updateProfile(data, patch);
          if (r.ok) setData(r.data);
          return r.ok;
        }}
      />
      <PreferencesForm
        value={data.preferences}
        onChange={(p) => setData((d) => updatePreferences(d, p))}
      />
    </div>
  );
}

export const profileVariants: VariantMeta[] = [
  {
    id: 'profile-card',
    component: 'ProfileCard',
    name: 'Card with inline edit',
    note: 'Avatar, name edit with validation, sign out.',
    render: () => <Demo layout="card" />,
  },
  {
    id: 'profile-inline',
    component: 'ProfileCard',
    name: 'Menu header',
    note: 'One-line identity row for menus and the top bar.',
    render: () => <Demo layout="inline" />,
  },
  {
    id: 'profile-preferences',
    component: 'PreferencesForm',
    name: 'Preferences',
    note: 'Language, theme, density, motion; applies instantly.',
    render: () => <Demo layout="card" />,
  },
];
