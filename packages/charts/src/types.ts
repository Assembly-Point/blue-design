/**
 * types.ts: the data shapes that charts in @blue-design/charts accept.
 *
 * Context: apps build data for the charts in their own code and pass it in. These types are the
 * contract, so an app knows exactly what a chart expects without reading the chart's code.
 * What it defines: Series (one named line or area with its values), XYData (an x axis, several
 * series, a title and optional label formatters for axes and tooltips), and Datum (one labelled
 * value, used by bars and donuts).
 * Gotcha: every series.values array should be the same length as xs, or the points will not line up.
 */
export interface Series {
  id: string;
  name: string;
  values: number[];
}
export interface XYData {
  xs: number[];
  series: Series[];
  /** Formats an x value for axis, tooltip and table. */
  xLabel?: (x: number) => string;
  /** Formats a y value for tooltip, table. */
  yLabel?: (y: number) => string;
  title: string;
}
export interface Datum {
  id: string;
  label: string;
  value: number;
}
