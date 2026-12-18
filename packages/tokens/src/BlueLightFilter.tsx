/**
 * BlueLightFilter.tsx: the warm yellow overlay that reduces blue light, drawn over the whole app.
 *
 * Context: @blue-design/tokens owns the look of every Blue Design app (skins, light and dark modes, the scale
 * and this filter). The filter is one more user setting: people who read late can warm the screen.
 * What it implements: BlueLightFilter draws one full-screen layer with the opacity the user chose
 * (useFilterOpacity reads it from the saved settings in react.ts and blueFilter.ts). It is a
 * decoration only, so it is hidden from assistive tech and never catches a click.
 * Gotcha: mount it once, near the root of the app. Mounting it twice stacks two layers.
 */
import { useFilterOpacity } from './react';

/** Mount once near the root. Yellow multiply layer, never above 0.6 opacity, ignores pointer events. */
export function BlueLightFilter() {
  const opacity = useFilterOpacity();
  return <div className="ap-blue-filter" aria-hidden="true" style={{ opacity }} />;
}
