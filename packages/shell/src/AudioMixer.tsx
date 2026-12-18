/**
 * AudioMixer.tsx: the volume mixer for an app's sound buses (music, effects, voice and so on).
 *
 * Context: Blue Design apps with sound expose one mixer in Settings, so a user can set each part of the
 * audio to its own level and mute it. The mixer state is saved between visits by mixer.ts.
 * What it implements: useMixer (loads the saved state for the given buses, saves on each change and
 * tells the app through onChange), MixerStrips (one vertical fader per bus with a master strip) and
 * MixerList (the same controls as a plain list for narrow screens). Each bus has a mute button with
 * an icon, not only a colour.
 * Gotcha: the bus ids passed to useMixer are the ones the saved state is loaded for, so keep them
 * stable between releases.
 */
import { VolumeIcon } from '@blue-design/ui';
import { Music, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from './catalog';
import {
  loadMixer,
  type MixerState,
  saveMixer,
  setBusGain,
  setMaster,
  toggleBusMute,
  toggleMute,
} from './mixer';
import { Btn } from './parts';
import './shell.css';

export interface Bus {
  id: string;
  label: string;
}

/** State hook: loads from versioned storage, saves on change, reports changes upward. */
export function useMixer(buses: readonly Bus[], onChange?: (s: MixerState) => void) {
  const ids = buses.map((b) => b.id);
  const [state, setState] = useState(() => loadMixer(ids));
  useEffect(() => {
    saveMixer(state);
    onChange?.(state);
  }, [state, onChange]);
  return [state, setState] as const;
}

function Fader({
  label,
  value,
  muted,
  vertical,
  onGain,
  onMute,
}: {
  label: string;
  value: number;
  muted: boolean;
  vertical: boolean;
  onGain: (v: number) => void;
  onMute: () => void;
}) {
  const t = useT();
  return (
    <div className="aps-fader" data-v={vertical ? 'vertical' : undefined}>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        aria-label={label}
        aria-valuetext={`${Math.round(value * 100)}%`}
        onChange={(e) => onGain(Number(e.target.value) / 100)}
      />
      <Btn
        icon={<VolumeIcon value={value} min={0} max={1} muted={muted} />}
        aria-label={`${muted ? t('Menu.Settings.Audio.Unmute.Label') : t('Menu.Settings.Audio.Mute.Label')}: ${label}`}
        aria-pressed={muted}
        onClick={onMute}
      />
      <span className="aps-mute">{label}</span>
    </div>
  );
}

export interface MixerProps {
  buses: readonly Bus[];
  state: MixerState;
  onState: (s: MixerState) => void;
}

/** Variant 1: vertical channel strips like a console, master last. */
export function MixerStrips({ buses, state, onState }: MixerProps) {
  const t = useT();
  return (
    <fieldset
      className="aps aps-fs"
      aria-label={t('Menu.Settings.Audio.Title')}
      style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}
    >
      {buses.map((b) => (
        <Fader
          key={b.id}
          vertical
          label={b.label}
          value={state.buses[b.id] ?? 1}
          muted={!!state.mutedBuses[b.id]}
          onGain={(v) => onState(setBusGain(state, b.id, v))}
          onMute={() => onState(toggleBusMute(state, b.id))}
        />
      ))}
      <Fader
        vertical
        label={t('Menu.Settings.Audio.Master.Label')}
        value={state.master}
        muted={state.muted}
        onGain={(v) => onState(setMaster(state, v))}
        onMute={() => onState(toggleMute(state))}
      />
    </fieldset>
  );
}

const range = { width: '100%', accentColor: 'var(--ap-accent)' } as const;
const rowGrid = {
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: 8,
  alignItems: 'center',
} as const;

/** Variant 2: compact list, one row per bus. Best for phones and popovers. */
export function MixerList({ buses, state, onState }: MixerProps) {
  const t = useT();
  return (
    <fieldset
      className="aps aps-fs"
      aria-label={t('Menu.Settings.Audio.Title')}
      style={{ display: 'grid', gap: 8 }}
    >
      <div style={rowGrid}>
        <Btn
          icon={<VolumeIcon value={state.master} min={0} max={1} muted={state.muted} />}
          aria-label={
            state.muted
              ? t('Menu.Settings.Audio.Unmute.Label')
              : t('Menu.Settings.Audio.Mute.Label')
          }
          aria-pressed={state.muted}
          onClick={() => onState(toggleMute(state))}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(state.master * 100)}
          aria-label={t('Menu.Settings.Audio.Master.Label')}
          onChange={(e) => onState(setMaster(state, Number(e.target.value) / 100))}
          style={range}
        />
      </div>
      {buses.map((b) => (
        <div key={b.id} style={rowGrid}>
          <Btn
            icon={state.mutedBuses[b.id] ? <VolumeX size={16} /> : <Music size={16} />}
            aria-label={`${state.mutedBuses[b.id] ? t('Menu.Settings.Audio.Unmute.Label') : t('Menu.Settings.Audio.Mute.Label')}: ${b.label}`}
            aria-pressed={!!state.mutedBuses[b.id]}
            onClick={() => onState(toggleBusMute(state, b.id))}
          />
          <label style={{ display: 'grid', gap: 2 }}>
            <span className="aps-mute">{b.label}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((state.buses[b.id] ?? 1) * 100)}
              onChange={(e) => onState(setBusGain(state, b.id, Number(e.target.value) / 100))}
              style={range}
            />
          </label>
        </div>
      ))}
    </fieldset>
  );
}
