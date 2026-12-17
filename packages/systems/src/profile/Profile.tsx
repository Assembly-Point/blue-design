/**
 * Profile.tsx: the account card (name, initials, sign-out) and the preferences form (language, theme, density, motion)
 *
 * Context: every APDS app has a "who am I and how do I like things" area: the account menu, the
 * settings page and the first-run profile step. This file draws the two parts of it: a card that
 * shows the person and lets them edit their name and sign out, and a form for their preferences.
 * What it implements: ProfileCard shows the initials on the chosen colour, in a card or an inline
 * layout, and opens the name editor (with validation: a name cannot be empty). PreferencesForm
 * shows the choices for language, theme (system, light or dark), density (comfortable or compact),
 * reduced motion and notifications. The rules behind both are in model.ts, and every string comes
 * from profileMessages in French and English.
 * Gotcha: the form only saves the choices it is given through its callbacks, so the app decides where
 * the preferences are stored.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';
import { Bell, Check, Globe, LogOut, Moon, Pencil, Rows3, Sun, SunMoon, Zap } from 'lucide-react';
import { useState } from 'react';
import { Btn, card, type Lang, tk } from '../kit';
import { initials, type Preferences, type Profile } from './model';

export const profileMessages = registerCatalog(
  'systems.profile',
  defineMessages(
    {
      'Profile.Edit.Action': 'Modifier',
      'Profile.Save.Action': 'Enregistrer',
      'Profile.SignOut.Action': 'Se déconnecter',
      'Profile.Name.Label': 'Nom',
      'Profile.Name.Error': 'Le nom ne peut pas être vide',
      'Profile.Language.Label': 'Langue',
      'Profile.Theme.Label': 'Thème',
      'Profile.Theme.System': 'Système',
      'Profile.Theme.Light': 'Clair',
      'Profile.Theme.Dark': 'Sombre',
      'Profile.Density.Label': 'Densité',
      'Profile.Density.Comfortable': 'Confortable',
      'Profile.Density.Compact': 'Compacte',
      'Profile.ReduceMotion.Label': 'Réduire les animations',
      'Profile.Notifications.Label': 'Notifications',
      'Profile.Saved.Status': 'Enregistré',
    },
    {
      'Profile.Edit.Action': 'Edit',
      'Profile.Save.Action': 'Save',
      'Profile.SignOut.Action': 'Sign out',
      'Profile.Name.Label': 'Name',
      'Profile.Name.Error': 'Name cannot be empty',
      'Profile.Language.Label': 'Language',
      'Profile.Theme.Label': 'Theme',
      'Profile.Theme.System': 'System',
      'Profile.Theme.Light': 'Light',
      'Profile.Theme.Dark': 'Dark',
      'Profile.Density.Label': 'Density',
      'Profile.Density.Comfortable': 'Comfortable',
      'Profile.Density.Compact': 'Compact',
      'Profile.ReduceMotion.Label': 'Reduce motion',
      'Profile.Notifications.Label': 'Notifications',
      'Profile.Saved.Status': 'Saved',
    },
  ),
);

const { useT } = createI18n(profileMessages);

export function Avatar({ profile, size = 40 }: { profile: Profile; size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        borderRadius: size,
        background: profile.color,
        color: '#fff',
        fontWeight: 600,
        fontSize: size * 0.4,
        flex: 'none',
      }}
    >
      {initials(profile.name)}
    </span>
  );
}

export interface ProfileCardProps {
  profile: Profile;
  /** Returns false when the edit is rejected. */
  onEdit?: (patch: Partial<Profile>) => boolean;
  onSignOut?: () => void;
  lang?: Lang;
  /** "card" is full width with inline edit; "inline" is a one-line header for menus. */
  layout?: 'card' | 'inline';
}

export function ProfileCard({
  profile,
  onEdit,
  onSignOut,
  lang = 'fr',
  layout = 'card',
}: ProfileCardProps) {
  const t = useT(lang);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [error, setError] = useState(false);
  if (layout === 'inline') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: tk('fg') }}>
        <Avatar profile={profile} size={32} />
        <span style={{ minWidth: 0 }}>
          <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {profile.name}
          </strong>
          {profile.email && (
            <span style={{ color: tk('mute'), fontSize: 12 }}>{profile.email}</span>
          )}
        </span>
        {onSignOut && (
          <Btn
            aria-label={t('Profile.SignOut.Action')}
            icon={<LogOut size={16} />}
            onClick={onSignOut}
            style={{ marginLeft: 'auto' }}
          />
        )}
      </div>
    );
  }
  return (
    <section style={{ ...card, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <Avatar profile={profile} size={56} />
      <div style={{ flex: 1, minWidth: 160 }}>
        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = onEdit?.({ name }) ?? true;
              setError(!ok);
              if (ok) setEditing(false);
            }}
            style={{ display: 'flex', gap: 6 }}
          >
            <input
              aria-label={t('Profile.Name.Label')}
              aria-invalid={error}
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                flex: 1,
                minHeight: 36,
                padding: '0 10px',
                background: tk('bg'),
                color: tk('fg'),
                border: `1px solid ${error ? tk('bad') : tk('line')}`,
                borderRadius: 8,
                font: 'inherit',
              }}
            />
            <Btn primary type="submit" icon={<Check size={16} />}>
              {t('Profile.Save.Action')}
            </Btn>
          </form>
        ) : (
          <>
            <strong style={{ fontSize: 18 }}>{profile.name}</strong>
            {profile.email && (
              <div style={{ color: tk('mute'), fontSize: 13 }}>{profile.email}</div>
            )}
          </>
        )}
        {error && (
          <div role="alert" style={{ color: tk('bad'), fontSize: 13 }}>
            {t('Profile.Name.Error')}
          </div>
        )}
      </div>
      {!editing && onEdit && (
        <Btn
          icon={<Pencil size={16} />}
          onClick={() => {
            setName(profile.name);
            setEditing(true);
          }}
        >
          {t('Profile.Edit.Action')}
        </Btn>
      )}
      {onSignOut && (
        <Btn icon={<LogOut size={16} />} onClick={onSignOut}>
          {t('Profile.SignOut.Action')}
        </Btn>
      )}
    </section>
  );
}

export interface PreferencesFormProps {
  value: Preferences;
  onChange: (patch: Partial<Preferences>) => void;
  lang?: Lang;
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
        border: 0,
        margin: 0,
        padding: 0,
        minWidth: 0,
      }}
    >
      <legend
        style={{
          float: 'left',
          display: 'inline-flex',
          gap: 6,
          alignItems: 'center',
          minWidth: 130,
          padding: 0,
          color: tk('mute'),
          fontSize: 13,
        }}
      >
        {icon}
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

/** Applies each choice immediately; there is no save button to forget. */
export function PreferencesForm({ value, onChange, lang = 'fr' }: PreferencesFormProps) {
  const t = useT(lang);
  return (
    <section style={{ ...card, display: 'grid', gap: 10 }}>
      <Row icon={<Globe size={16} />} label={t('Profile.Language.Label')}>
        <Btn
          pressed={value.language === 'fr'}
          icon={<Check size={14} />}
          onClick={() => onChange({ language: 'fr' })}
        >
          Français
        </Btn>
        <Btn
          pressed={value.language === 'en'}
          icon={<Check size={14} />}
          onClick={() => onChange({ language: 'en' })}
        >
          English
        </Btn>
      </Row>
      <Row icon={<SunMoon size={16} />} label={t('Profile.Theme.Label')}>
        <Btn
          pressed={value.theme === 'system'}
          icon={<SunMoon size={14} />}
          onClick={() => onChange({ theme: 'system' })}
        >
          {t('Profile.Theme.System')}
        </Btn>
        <Btn
          pressed={value.theme === 'light'}
          icon={<Sun size={14} />}
          onClick={() => onChange({ theme: 'light' })}
        >
          {t('Profile.Theme.Light')}
        </Btn>
        <Btn
          pressed={value.theme === 'dark'}
          icon={<Moon size={14} />}
          onClick={() => onChange({ theme: 'dark' })}
        >
          {t('Profile.Theme.Dark')}
        </Btn>
      </Row>
      <Row icon={<Rows3 size={16} />} label={t('Profile.Density.Label')}>
        <Btn
          pressed={value.density === 'comfortable'}
          icon={<Rows3 size={14} />}
          onClick={() => onChange({ density: 'comfortable' })}
        >
          {t('Profile.Density.Comfortable')}
        </Btn>
        <Btn
          pressed={value.density === 'compact'}
          icon={<Rows3 size={14} />}
          onClick={() => onChange({ density: 'compact' })}
        >
          {t('Profile.Density.Compact')}
        </Btn>
      </Row>
      <Row icon={<Zap size={16} />} label={t('Profile.ReduceMotion.Label')}>
        <Btn
          pressed={value.reduceMotion}
          icon={<Zap size={14} />}
          onClick={() => onChange({ reduceMotion: !value.reduceMotion })}
        >
          {t('Profile.ReduceMotion.Label')}
        </Btn>
      </Row>
      <Row icon={<Bell size={16} />} label={t('Profile.Notifications.Label')}>
        <Btn
          pressed={value.notifications}
          icon={<Bell size={14} />}
          onClick={() => onChange({ notifications: !value.notifications })}
        >
          {t('Profile.Notifications.Label')}
        </Btn>
      </Row>
    </section>
  );
}
