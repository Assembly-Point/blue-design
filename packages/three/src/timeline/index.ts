/**
 * index.ts: the door of the timeline folder (a value timeline with named stops and its pure rules).
 *
 * Where it lives: packages/three/src/timeline, re-exported by the package index.
 * Gotcha: new public names here are exported by @blue-design/three, so grep the name in other packages first.
 */
export { StopTimeline, type StopTimelineProps, type TimelineStopButton } from './StopTimeline';
export {
  activeStop,
  advance,
  formatReadout,
  glideDuration,
  nextStop,
  planGlide,
  snapValue,
  type TimelineStop,
} from './timeline-model';
