/**
 * volumeLevel.ts: which vvd-icons speaker to show for a volume level.
 *
 * Kept apart from VolumeIcon.tsx (and named differently: file names that differ only by case clash on Windows) so the thresholds can be tested without a DOM.
 * Muted, or a level at the bottom of the range, shows the crossed speaker; then one, two
 * and three sound lines as the level rises. Values outside the range are clamped.
 */
import { sliderPercent } from './sliderMath';
import type { VvdIconName } from './VvdIcon';

export type VolumeIconName = Extract<
  VvdIconName,
  'volume-off' | 'volume' | 'volume-high' | 'volume-max'
>;

export function volumeIconName(value: number, min = 0, max = 100, muted = false): VolumeIconName {
  const pct = sliderPercent(value, min, max);
  if (muted || pct <= 0) return 'volume-off';
  if (pct <= 33) return 'volume';
  if (pct <= 66) return 'volume-high';
  return 'volume-max';
}
