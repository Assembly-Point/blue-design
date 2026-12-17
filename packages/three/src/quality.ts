/** GPU quality tiers. Pure logic (no WebGL needed) so it is unit-testable. */

export type QualityTier = 'low' | 'medium' | 'high';

export interface QualitySettings {
  tier: QualityTier;
  antialias: boolean;
  /** R3F `dpr` min/max clamp. */
  dpr: [number, number];
  powerPreference: WebGLPowerPreference;
  /** Multiplier for instance counts, segments and particle counts. */
  detail: number;
  shadows: boolean;
  reason: string;
}

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  low: {
    tier: 'low',
    antialias: false,
    dpr: [1, 1],
    powerPreference: 'default',
    detail: 0.4,
    shadows: false,
    reason: 'preset',
  },
  medium: {
    tier: 'medium',
    antialias: true,
    dpr: [1, 1.5],
    powerPreference: 'high-performance',
    detail: 0.75,
    shadows: false,
    reason: 'preset',
  },
  high: {
    tier: 'high',
    antialias: true,
    dpr: [1, 2],
    powerPreference: 'high-performance',
    detail: 1,
    shadows: true,
    reason: 'preset',
  },
};

const BEEFY_GPU =
  /\b(GeForce|GTX|RTX|Quadro|Tesla|Radeon|RX\s?\d|Apple\s+M\d|Arc\s+(A|B|Pro)|Adreno\s*(7|8)|Mali-G7|Mali-G8)\b/i;
const WEAK_GPU =
  /(Intel\([^)]*\)\s*(HD|UHD|Iris)|Intel\s+(HD|UHD|Iris)|SwiftShader|llvmpipe|Microsoft Basic Render)/i;

export interface QualityInput {
  /** UNMASKED_RENDERER_WEBGL, or empty when unavailable. */
  renderer?: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  devicePixelRatio?: number;
  /** Phones and tablets stay on the low tier. */
  mobile?: boolean;
  /** Data saver or low-power hint. */
  saveData?: boolean;
}

/** Pick a tier from probe facts. Order: mobile/saveData, weak GPU, beefy GPU or host, else medium. */
export function chooseQuality(input: QualityInput = {}): QualitySettings {
  const renderer = input.renderer ?? '';
  const pick = (tier: QualityTier, reason: string): QualitySettings => ({
    ...QUALITY_PRESETS[tier],
    reason,
  });
  if (input.mobile) return pick('low', 'mobile');
  if (input.saveData) return pick('low', 'save-data');
  if (WEAK_GPU.test(renderer)) return pick('low', `weak-gpu:${renderer.slice(0, 48)}`);
  const beefyHost =
    (input.deviceMemory ?? 0) >= 8 || (input.hardwareConcurrency ?? 0) >= 8;
  if (BEEFY_GPU.test(renderer)) return pick('high', `beefy-gpu:${renderer.slice(0, 48)}`);
  if (beefyHost && (input.devicePixelRatio ?? 1) >= 1) return pick('high', 'beefy-host');
  return pick('medium', renderer ? `mid:${renderer.slice(0, 48)}` : 'mid-desktop');
}

/** Resolve a user setting: 'auto' runs the probe, a fixed tier wins. */
export function resolveQuality(
  setting: QualityTier | 'auto' | undefined,
  probe: () => QualityInput,
): QualitySettings {
  if (setting && setting !== 'auto') return QUALITY_PRESETS[setting];
  return chooseQuality(probe());
}

/** Step one tier down (used when measured fps is poor). Never goes below low. */
export function downgrade(tier: QualityTier): QualityTier {
  return tier === 'high' ? 'medium' : 'low';
}

/** Reads the GPU renderer string via a throwaway WebGL context. Browser only. */
export function probeRenderer(): string {
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as
      | WebGLRenderingContext
      | WebGL2RenderingContext
      | null;
    if (!gl) return '';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
  } catch {
    return '';
  }
}

/** Collects the live browser facts for chooseQuality. */
export function probeBrowser(): QualityInput {
  if (typeof navigator === 'undefined') return {};
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    renderer: probeRenderer(),
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    devicePixelRatio: typeof window === 'undefined' ? 1 : window.devicePixelRatio,
    mobile: /Android|iPhone|iPad|iPod/i.test(nav.userAgent),
    saveData: nav.connection?.saveData === true,
  };
}
