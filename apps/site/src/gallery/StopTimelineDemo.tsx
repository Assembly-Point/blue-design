/**
 * StopTimelineDemo.tsx: the live example of StopTimeline, folding a pie box.
 *
 * Where it lives: apps/site/src/gallery, loaded lazily by docs.planning.tsx.
 * Why its own file: a lazy import of the whole @blue-design/three package keeps every export of it, which added over
 * 30 KB to the first load of the site. A static import here lets the build keep StopTimeline only.
 */
import { StopTimeline } from '@blue-design/three';
import { Box, Package, Square } from 'lucide-react';
import { useState } from 'react';
import { useTx } from './useTx';

export default function StopTimelineDemo() {
  const x = useTx();
  const [angle, setAngle] = useState(90);
  return (
    <StopTimeline
      value={angle}
      onChange={setAngle}
      sliderLabel={x('Angle de pliage de la boîte à tarte', 'Pie box fold angle')}
      stops={[
        { id: 'flat', value: 0, label: x('À plat', 'Flat'), icon: <Square size={16} /> },
        { id: 'half', value: 90, label: x('À moitié', 'Half'), icon: <Box size={16} /> },
        { id: 'closed', value: 180, label: x('Fermée', 'Closed'), icon: <Package size={16} /> },
      ]}
    />
  );
}
