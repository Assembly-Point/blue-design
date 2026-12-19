/**
 * VolumeIcon.tsx: a speaker icon that follows the volume, from muted to three sound lines.
 *
 * Where it lives: packages/ui. Use it as the `icon` of a volume Slider or on a mute button,
 * so the glyph shows the level at a glance. The four glyphs (volume-off, volume,
 * volume-high, volume-max) come from vvd-icons (volumeGlyphs.ts), drawn by VvdGlyph without
 * loading the whole icon set.
 *
 * What it gives you: <VolumeIcon value={v} muted={muted} />. At 0 or when muted it shows the
 * crossed speaker; up to a third one line, up to two thirds two lines, above that three.
 *
 * Worth knowing: the speaker body sits at the same place in all four glyphs, so the icon
 * only adds or removes lines as you drag. Decorative by default (the slider has its own
 * label); pass title if it stands alone.
 */

import { VvdGlyph } from './VvdGlyph';
import { VOLUME_GLYPHS } from './volumeGlyphs';
import { volumeIconName } from './volumeLevel';

export interface VolumeIconProps {
  value: number;
  min?: number;
  max?: number;
  muted?: boolean;
  size?: number;
  title?: string;
  className?: string;
}

export function VolumeIcon({
  value,
  min,
  max,
  muted,
  size = 16,
  title,
  className,
}: VolumeIconProps) {
  return (
    <VvdGlyph
      els={VOLUME_GLYPHS[volumeIconName(value, min, max, muted)]}
      size={size}
      title={title}
      className={className}
    />
  );
}
