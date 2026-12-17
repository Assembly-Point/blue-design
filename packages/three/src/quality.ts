/**
 * quality.ts: the graphics quality tiers (low, medium, high, ultra) and the rules that pick one.
 *
 * Where it lives: packages/three, the bottom of the quality stack. qualityPrefs.ts adds the
 * person's overrides, qualityStore.ts shares them page-wide, hooks.ts reads them in each scene.
 *
 * What it gives you: QUALITY_PRESETS maps each tier to a full QualitySettings (resolution, shadows,
 * anti-aliasing mode and more). AaMode names the three ways to smooth edges (none, msaa, smaa).
 * chooseQuality() and resolveQuality() pick the tier for a device, and downgrade() steps a tier down
 * one notch.
 *
 * Worth knowing: there is no WebGL in this file, so it can be unit tested in plain Node (see
 * quality.test.ts). Change a number here and every 3D scene in every app changes with it.
 */

export type QualityTier = 'low' | 'medium' | 'high' | 'ultra';
export const TIERS: readonly QualityTier[] = ['low', 'medium', 'high', 'ultra'];

/** none: raw edges. msaa: hardware multisampling on the canvas. smaa: post-process (needed with the AO chain). */
export type AaMode = 'none' | 'msaa' | 'smaa';

export interface QualitySettings {
  tier: QualityTier;
  /** WebGL context attribute: true only for the 'msaa' mode. Fixed at canvas creation. */
  antialias: boolean;
  aa: AaMode;
  /** R3F `dpr` min/max clamp. */
  dpr: [number, number];
  powerPreference: WebGLPowerPreference;
  /** Multiplier for instance counts, segments and particle counts. */
  detail: number;
  shadows: boolean;
  /** Edge length of the key light shadow map. */
  shadowMapSize: number;
  /** Wider shadow-radius blur (three 0.187 has one PCF map type; softness comes from the radius). */
  shadowSoft: boolean;
  ao: boolean;
  /** GTAO samples per pixel. */
  aoSamples: number;
  bloom: boolean;
  /** Generated environment (image based lighting). */
  ibl: boolean;
  /** Edge length of the generated PBR textures. */
  textureSize: number;
  anisotropy: number;
  reason: string;
}

type Preset = Omit<QualitySettings, 'tier' | 'reason'>;

const PRESET_BODY: Record<QualityTier, Preset> = {
  low: {
    antialias: false,
    aa: 'none',
    dpr: [1, 1],
    powerPreference: 'default',
    detail: 0.4,
    shadows: false,
    shadowMapSize: 512,
    shadowSoft: false,
    ao: false,
    aoSamples: 0,
    bloom: false,
    ibl: false,
    textureSize: 128,
    anisotropy: 1,
  },
  medium: {
    antialias: true,
    aa: 'msaa',
    dpr: [1, 1.5],
    powerPreference: 'high-performance',
    detail: 0.75,
    shadows: true,
    shadowMapSize: 1024,
    shadowSoft: false,
    ao: false,
    aoSamples: 0,
    bloom: false,
    ibl: true,
    textureSize: 256,
    anisotropy: 4,
  },
  high: {
    antialias: false,
    aa: 'smaa',
    dpr: [1, 2],
    powerPreference: 'high-performance',
    detail: 1,
    shadows: true,
    shadowMapSize: 2048,
    shadowSoft: true,
    ao: true,
    aoSamples: 8,
    bloom: false,
    ibl: true,
    textureSize: 512,
    anisotropy: 8,
  },
  ultra: {
    antialias: false,
    aa: 'smaa',
    dpr: [1, 2],
    powerPreference: 'high-performance',
    detail: 1.25,
    shadows: true,
    shadowMapSize: 4096,
    shadowSoft: true,
    ao: true,
    aoSamples: 16,
    bloom: true,
    ibl: true,
    textureSize: 1024,
    anisotropy: 16,
  },
};

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  low: { tier: 'low', reason: 'preset', ...PRESET_BODY.low },
  medium: { tier: 'medium', reason: 'preset', ...PRESET_BODY.medium },
  high: { tier: 'high', reason: 'preset', ...PRESET_BODY.high },
  ultra: { tier: 'ultra', reason: 'preset', ...PRESET_BODY.ultra },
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
  const beefyHost = (input.deviceMemory ?? 0) >= 8 || (input.hardwareConcurrency ?? 0) >= 8;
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
  const i = TIERS.indexOf(tier);
  return TIERS[Math.max(0, i - 1)] ?? 'low';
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
