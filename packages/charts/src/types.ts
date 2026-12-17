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
