import { useEffect, useState } from 'react';
import { probeBrowser, type QualitySettings, type QualityTier, resolveQuality } from './quality';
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
      attributeFilter: ['data-theme', 'data-skin', 'class', 'style'],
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

/** Quality settings: fixed tier, or a one-time GPU probe for 'auto'. */
export function useQuality(setting: QualityTier | 'auto' = 'auto'): QualitySettings {
  const [q, setQ] = useState(() =>
    resolveQuality(setting === 'auto' ? 'medium' : setting, probeBrowser),
  );
  useEffect(() => {
    setQ(resolveQuality(setting, probeBrowser));
  }, [setting]);
  return q;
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
