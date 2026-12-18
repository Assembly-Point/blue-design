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
import {
  Bell,
  Check,
  Globe,
  Inbox,
  LogOut,
  Moon,
  Palette,
  Pencil,
  Rows3,
  Ruler,
  Sun,
  SunMoon,
  Type,
  Volume2,
  Zap,
} from 'lucide-react';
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
      'Profile.Units.Label': 'Unités',
      'Profile.Units.Metric': 'Métriques',
      'Profile.Units.Imperial': 'Impériales',
      'Profile.Scale.Label': 'Taille du texte',
      'Profile.Skin.Label': 'Thème visuel',
      'Profile.Notify.Toasts': 'Bulles à l’écran',
      'Profile.Notify.Inbox': 'Boîte de réception',
      'Profile.Notify.Sounds': 'Sons',
      'Profile.Notifications.Label': 'Notifications',
      'Profile.Saved.Status': 'Enregistré',
      'Profile.Color.Label': 'Couleur de l’avatar',
      'Profile.Color.Blue': 'Bleu',
      'Profile.Color.Green': 'Vert',
      'Profile.Color.Purple': 'Violet',
      'Profile.Color.Pink': 'Rose',
      'Profile.Color.Orange': 'Orange',
      'Profile.Color.Red': 'Rouge',
      'Profile.Color.Teal': 'Sarcelle',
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
      'Profile.Units.Label': 'Units',
      'Profile.Units.Metric': 'Metric',
      'Profile.Units.Imperial': 'Imperial',
      'Profile.Scale.Label': 'Text size',
      'Profile.Skin.Label': 'Visual theme',
      'Profile.Notify.Toasts': 'On-screen toasts',
      'Profile.Notify.Inbox': 'Inbox',
      'Profile.Notify.Sounds': 'Sounds',
      'Profile.Notifications.Label': 'Notifications',
      'Profile.Saved.Status': 'Saved',
      'Profile.Color.Label': 'Avatar colour',
      'Profile.Color.Blue': 'Blue',
      'Profile.Color.Green': 'Green',
      'Profile.Color.Purple': 'Purple',
      'Profile.Color.Pink': 'Pink',
      'Profile.Color.Orange': 'Orange',
      'Profile.Color.Red': 'Red',
      'Profile.Color.Teal': 'Teal',
    },
  ),
);

const { useT } = createI18n(profileMessages);

/** Avatar colours; each is dark enough for white initials. */
const AVATAR_COLORS = [
  { hex: '#2f81f7', key: 'Profile.Color.Blue' },
  { hex: '#1a7f37', key: 'Profile.Color.Green' },
  { hex: '#8250df', key: 'Profile.Color.Purple' },
  { hex: '#bf3989', key: 'Profile.Color.Pink' },
  { hex: '#bc4c00', key: 'Profile.Color.Orange' },
  { hex: '#cf222e', key: 'Profile.Color.Red' },
  { hex: '#0b6b4c', key: 'Profile.Color.Teal' },
] as const;

function ColorChoice({
  value,
  onPick,
  lang,
}: {
  value: string;
  onPick: (hex: string) => void;
  lang: Lang;
}) {
  const t = useT(lang);
  return (
    <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
      <span style={{ color: tk('mute'), fontSize: 13 }}>{t('Profile.Color.Label')}</span>
      <div
        role="group"
        aria-label={t('Profile.Color.Label')}
        style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}
      >
        {AVATAR_COLORS.map((c) => {
          const on = c.hex === value;
          return (
            <button
              key={c.hex}
              type="button"
              title={t(c.key)}
              aria-label={t(c.key)}
              aria-pressed={on}
              onClick={() => onPick(c.hex)}
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 28,
                height: 28,
                padding: 0,
                borderRadius: 14,
                border: `2px solid ${on ? tk('fg') : 'transparent'}`,
                background: c.hex,
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              {on && <Check size={14} aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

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
        {onEdit && (
          <ColorChoice value={profile.color} lang={lang} onPick={(hex) => onEdit({ color: hex })} />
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
  /** Skins the app offers (the app owns the theme; this form only shows the choice). */
  skins?: readonly { value: string; label: string }[];
  skin?: string;
  onSkin?: (skin: string) => void;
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
export function PreferencesForm({
  value,
  onChange,
  lang = 'fr',
  skins,
  skin,
  onSkin,
}: PreferencesFormProps) {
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
      <Row icon={<Ruler size={16} />} label={t('Profile.Units.Label')}>
        <Btn
          pressed={value.units === 'metric'}
          icon={<Ruler size={14} />}
          onClick={() => onChange({ units: 'metric' })}
        >
          {t('Profile.Units.Metric')}
        </Btn>
        <Btn
          pressed={value.units === 'imperial'}
          icon={<Ruler size={14} />}
          onClick={() => onChange({ units: 'imperial' })}
        >
          {t('Profile.Units.Imperial')}
        </Btn>
      </Row>
      <Row icon={<Type size={16} />} label={t('Profile.Scale.Label')}>
        <input
          type="range"
          min={90}
          max={120}
          step={1}
          value={value.scale}
          aria-label={t('Profile.Scale.Label')}
          aria-valuetext={`${value.scale} %`}
          onChange={(e) => onChange({ scale: Number(e.target.value) })}
        />
        <span style={{ fontSize: 13, color: tk('mute') }}>{value.scale} %</span>
      </Row>
      {skins && onSkin && (
        <Row icon={<Palette size={16} />} label={t('Profile.Skin.Label')}>
          {skins.map((s) => (
            <Btn
              key={s.value}
              pressed={skin === s.value}
              icon={<Palette size={14} />}
              onClick={() => onSkin(s.value)}
            >
              {s.label}
            </Btn>
          ))}
        </Row>
      )}
      <Row icon={<Bell size={16} />} label={t('Profile.Notifications.Label')}>
        <Btn
          pressed={value.notifyToasts}
          icon={<Bell size={14} />}
          onClick={() => onChange({ notifyToasts: !value.notifyToasts })}
        >
          {t('Profile.Notify.Toasts')}
        </Btn>
        <Btn
          pressed={value.notifyInbox}
          icon={<Inbox size={14} />}
          onClick={() => onChange({ notifyInbox: !value.notifyInbox })}
        >
          {t('Profile.Notify.Inbox')}
        </Btn>
        <Btn
          pressed={value.notifySounds}
          icon={<Volume2 size={14} />}
          onClick={() => onChange({ notifySounds: !value.notifySounds })}
        >
          {t('Profile.Notify.Sounds')}
        </Btn>
      </Row>
    </section>
  );
}
