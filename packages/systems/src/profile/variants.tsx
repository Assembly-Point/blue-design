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
