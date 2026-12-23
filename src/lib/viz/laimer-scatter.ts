/** Geometry and reference values of the volume against regain rate plot. Axis limits follow figure 1 of the report. */
export const plot = { w: 380, h: 316, left: 34, right: 4, top: 6, bottom: 36 } as const;
const X = [6, 37.5] as const;
const Y = [0, 31.5] as const;

export const sx = (v: number) => plot.left + ((v - X[0]) / (X[1] - X[0])) * (plot.w - plot.left - plot.right);
export const sy = (r: number) => plot.h - plot.bottom - ((r - Y[0]) / (Y[1] - Y[0])) * (plot.h - plot.top - plot.bottom);

/** Linear interpolation between ranks, as pandas does it in the notebook. */
export function quantile(values: readonly number[], q: number): number {
  const s = [...values].sort((a, b) => a - b);
  const at = (s.length - 1) * q;
  const low = Math.floor(at);
  return s[low]! + (at - low) * ((s[low + 1] ?? s[low]!) - s[low]!);
}
export const median = (values: readonly number[]) => quantile(values, 0.5);

/** The zone named by the hypotheses: top quarter for volume (H1), middle half for the regain rate (H2). */
export const expected = (players: readonly { v: number; r: number }[]) => ({
  v: quantile(players.map((p) => p.v), 0.75),
  r: [quantile(players.map((p) => p.r), 0.25), quantile(players.map((p) => p.r), 0.75)] as const,
});
