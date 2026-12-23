import { swarm } from './swarm';

/** One player in one half. `g` position group ('' without a position code), `h` half, `v` scans per minute, `p` links both halves, `n` points to a named player. */
export interface ScanPoint { g: string; h: 1 | 2; v: number; p?: number; n?: number }
/** One row of the ranking: a player in one position group, highest average first. */
export interface ScanPlayer { name: string; club: string; g: string }
export type ScanView = 'players' | 'groups' | 'halves';

export const SCALE = 30;
/** Rows from the highest to the lowest average. Points without a position code come last. */
export const rows = [
  { g: 'DM', name: 'Defensive midfield' }, { g: 'CB', name: 'Centre-back' }, { g: 'FW', name: 'Forward' }, { g: 'WM', name: 'Wide midfield' },
  { g: 'FB', name: 'Full-back' }, { g: 'CM', name: 'Central midfield' }, { g: 'GK', name: 'Goalkeeper' }, { g: '', name: 'Position not coded' },
] as const;

/** Two drawings of the same chart: labels beside the rows on wide figures, above them on narrow ones. */
export const sizes = {
  wide: { w: 720, x0: 156, x1: 660, top: 8, row: 39, r: 4.3, label: 0 },
  narrow: { w: 340, x0: 8, x1: 332, top: 6, row: 53, r: 3.5, label: 14 },
} as const;
export type Size = keyof typeof sizes;

export const bottom = (s: Size) => sizes[s].top + rows.length * sizes[s].row;
export const px = (s: Size, v: number) => sizes[s].x0 + (v / SCALE) * (sizes[s].x1 - sizes[s].x0);
/** Second-half rate on the vertical axis of the halves view. */
export const py = (s: Size, v: number) => bottom(s) - (v / SCALE) * (bottom(s) - sizes[s].top);
export const rowY = (s: Size, i: number) => sizes[s].top + i * sizes[s].row + sizes[s].label + (sizes[s].row - sizes[s].label) / 2;

export const mean = (points: readonly ScanPoint[], g: string) => {
  const v = points.filter((p) => p.g === g).map((p) => p.v);
  return v.reduce((a, b) => a + b, 0) / v.length;
};

/** Average of a ranked player in the position group of the ranking, and in any other group. */
export function playerMean(points: readonly ScanPoint[], players: readonly ScanPlayer[], n: number, other = false): number {
  const v = points.filter((p) => p.n === n && (p.g === players[n]!.g) !== other).map((p) => p.v);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

/** First- and second-half rate of every player-match with both halves, in the order of `p`. */
export function pairs(points: readonly ScanPoint[]): [number, number][] {
  const out: [number, number][] = [];
  for (const p of points) if (p.p !== undefined) (out[p.p] ??= [0, 0])[p.h - 1] = p.v;
  return out;
}

export function correlation(xy: readonly [number, number][]): number {
  const n = xy.length;
  const [mx, my] = [0, 1].map((k) => xy.reduce((s, p) => s + p[k]!, 0) / n) as [number, number];
  let [sxy, sxx, syy] = [0, 0, 0];
  for (const [x, y] of xy) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}

/** Position of every point. In the halves view both dots of a pair meet in one place, single halves are null.
    In the players view only the ranked players have a place. */
export function layout(points: readonly ScanPoint[], size: Size, view: ScanView): ([number, number] | null)[] {
  if (view === 'halves') {
    const xy = pairs(points);
    return points.map((p) => (p.p === undefined ? null : [px(size, xy[p.p]![0]), py(size, xy[p.p]![1])]));
  }
  if (view === 'players') return points.map((p) => (p.n === undefined ? null : [px(size, p.v), rowY(size, p.n)]));
  const out: [number, number][] = [];
  rows.forEach((row, i) => {
    const idx = points.flatMap((p, k) => (p.g === row.g ? [k] : []));
    const xs = idx.map((k) => px(size, points[k]!.v));
    const ys = swarm(xs, sizes[size].r + 0.3);
    // Dense groups are pressed together vertically, so a stack never reaches the next row. The value on the axis stays exact.
    const room = (sizes[size].row - sizes[size].label) / 2 - sizes[size].r + 1;
    const squeeze = Math.min(1, room / Math.max(...ys.map(Math.abs), 1));
    idx.forEach((k, j) => { out[k] = [xs[j]!, rowY(size, i) + ys[j]! * squeeze]; });
  });
  return out;
}
