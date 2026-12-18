/**
 * hooks.ts: the React hooks that tell a 3D component how to behave on this device and this page.
 *
 * Where it lives: packages/three, used by Scene.tsx and by every 3D component through useSceneEnv.
 *
 * What it gives you: useQuality() returns the quality settings for the device, merging the probed
 * capability, the economy mode from @blue-design/adaptive (toThreeQuality, usePerfMode) and the person's
 * prefs. useSceneTokens() reads the theme colours. useReducedMotion() reports the OS setting, and
 * useInView(ref) says whether an element is on screen so a scene can pause. probedQuality() reads
 * the device capabilities.
 *
 * Worth knowing: the adaptive economy mode is the reason 3D stays smooth on weak phones. A user's
 * explicit choice in the quality panel always beats the automatic choice.
 */
import { toThreeQuality, usePerfMode } from '@blue-design/adaptive';
import { useEffect, useState } from 'react';
import {
  probeBrowser,
  QUALITY_PRESETS,
  type QualitySettings,
  type QualityTier,
  resolveQuality,
  TIERS,
} from './quality';
import { applyPrefs } from './qualityPrefs';
import { useQualityState } from './qualityStore';
import { readDomTokens, type SceneTokens, TOKEN_DEFAULTS } from './tokens';

/** True while the user asks for reduced motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** Live tokens: re-read when the theme attribute, class or inline style on <html> changes. */
export function useSceneTokens(): SceneTokens {
  const [tokens, setTokens] = useState<SceneTokens>(TOKEN_DEFAULTS);
  useEffect(() => {
    const read = () => setTokens(readDomTokens());
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-mode', 'data-skin', 'class', 'style'],
    });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', read);
    return () => {
      mo.disconnect();
      mq.removeEventListener('change', read);
    };
  }, []);
  return tokens;
}

let probed: QualitySettings | null = null;
/** The GPU probe runs once per page; every Scene and the panel share it. */
export function probedQuality(): QualitySettings {
  probed ??= resolveQuality('auto', probeBrowser);
  return probed;
}

/**
 * Quality settings. A fixed tier ignores everything else (used by comparison views).
 * 'auto' = GPU probe, then the player's per-key overrides, then the fps advisor's downgrade if one is active.
 */
export function useQuality(setting: QualityTier | 'auto' = 'auto'): QualitySettings {
  const state = useQualityState();
  const cap = toThreeQuality(usePerfMode()); // economy mode lowers the ceiling, never raises it
  if (setting !== 'auto') return QUALITY_PRESETS[setting];
  const probe = probedQuality();
  const capped =
    cap && TIERS.indexOf(cap) < TIERS.indexOf(probe.tier)
      ? { ...QUALITY_PRESETS[cap], reason: 'adaptive performance' }
      : probe;
  const base = state.autoTier
    ? { ...QUALITY_PRESETS[state.autoTier], reason: 'auto-downgrade' }
    : capped;
  return applyPrefs(base, state.autoTier ? { ...state.prefs, preset: 'auto' } : state.prefs);
}

/** True while the element is on screen and the tab is visible. */
export function useInView(el: React.RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let visible = true;
    let tab = document.visibilityState !== 'hidden';
    const sync = () => setInView(visible && tab);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      sync();
    });
    io.observe(node);
    const onVis = () => {
      tab = document.visibilityState !== 'hidden';
      sync();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [el]);
  return inView;
}
