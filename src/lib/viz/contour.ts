import { contours } from 'd3-contour';

/**
 * The thesis' error map: mean absolute difference in control per cell, row-major, 60 x 40 grid points from
 * corner to corner of a 105 x 68 m pitch, attack to the right.
 */
export interface ErrorMap { frames: number; nx: number; ny: number; error: number[] }

/** Lower limits of the colour bands. The first one takes everything below 0.15. */
export const bands = [0, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45];

/**
 * Build-time contour bands of the attacking half, goal at the top, in decimetres (680 wide, 525 high). The edge
 * cells are repeated once around the grid, so the bands reach past the pitch and need clipping to it.
 */
export function halfPitchBands({ error, nx, ny }: ErrorMap): string[] {
  const w = ny, h = nx / 2;
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  const grid = Array.from({ length: (w + 2) * (h + 2) }, (_, i) => {
    const col = clamp((i % (w + 2)) - 1, w - 1), row = clamp(Math.floor(i / (w + 2)) - 1, h - 1);
    return error[col * nx + (nx - 1 - row)]!;
  });
  const [sx, sy] = [680 / w, 525 / h];
  return contours().size([w + 2, h + 2]).thresholds(bands)(grid)
    .map((c) => c.coordinates.map((poly) => poly.map((ring) => `M${ring.map(([x, y]) => `${((x! - 1) * sx).toFixed(0)} ${((y! - 1) * sy).toFixed(0)}`).join('L')}Z`).join('')).join(''));
}

/** Mean error inside the attacked penalty box and on the rest of the pitch. */
export function boxAndRest({ error, nx, ny }: ErrorMap): { box: number; rest: number } {
  const sum = { box: 0, rest: 0 }, n = { box: 0, rest: 0 };
  error.forEach((v, i) => {
    const x = ((i % nx) / (nx - 1)) * 105, y = (Math.floor(i / nx) / (ny - 1)) * 68;
    const zone = x >= 88.5 && y >= 13.84 && y <= 54.16 ? 'box' : 'rest';
    sum[zone] += v;
    n[zone] += 1;
  });
  return { box: sum.box / n.box, rest: sum.rest / n.rest };
}
