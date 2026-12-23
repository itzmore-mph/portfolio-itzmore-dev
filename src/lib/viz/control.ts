import { contours } from 'd3-contour';

/** Metres on a 105 x 68 m pitch, attack towards x = 105. */
export type Point = readonly [number, number];
export interface Scene { clip: string; frame: number; ball: Point; attack: Point[]; defence: Point[] }

/** Same model and constants as the thesis: 0.7 s reaction, 5 m/s from standing, logistic with sigma 0.45 s. */
const REACTION = 0.7, SPEED = 5, K = Math.PI / (Math.sqrt(3) * 0.45);
const arrival = (team: readonly Point[], x: number, y: number) =>
  REACTION + Math.min(...team.map(([px, py]) => Math.hypot(px - x, py - y))) / SPEED;

/** Probability that the attacking team reaches a point first. */
export function control(attack: readonly Point[], defence: readonly Point[], x: number, y: number): number {
  return 1 / (1 + Math.exp(K * (arrival(attack, x, y) - arrival(defence, x, y))));
}

/** Attacking control of the penalty box, on the 60 x 40 grid of the thesis. */
export function boxControl(attack: readonly Point[], defence: readonly Point[]): number {
  let sum = 0, n = 0;
  for (let i = 0; i < 60; i++) for (let j = 0; j < 40; j++) {
    const x = (i / 59) * 105, y = (j / 39) * 68;
    if (x < 88.5 || y < 13.84 || y > 54.16) continue;
    sum += control(attack, defence, x, y);
    n += 1;
  }
  return sum / n;
}

/** Lower limits of the colour bands. */
export const bands = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
/** Metres of pitch shown below the goal line. */
export const DEPTH = 43;
/** Drawing position in decimetres, goal at the top. */
export const place = ([x, y]: Point): [number, number] => [Math.round(y * 10), Math.round((105 - x) * 10)];

/** Build-time contour bands on a 0.5 m grid. They reach one cell past the pitch and need clipping to it. */
export function surface(attack: readonly Point[], defence: readonly Point[]): string[] {
  const s = 0.5, w = 68 / s + 2, h = DEPTH / s + 2;
  const grid = Array.from({ length: w * h }, (_, i) =>
    control(attack, defence, 105 - (Math.floor(i / w) - 0.5) * s, ((i % w) - 0.5) * s));
  return contours().size([w, h]).thresholds(bands)(grid)
    .map((c) => c.coordinates.map((poly) => poly.map((ring) => `M${ring.map(([x, y]) => `${((x! - 1) * s * 10).toFixed(0)} ${((y! - 1) * s * 10).toFixed(0)}`).join('L')}Z`).join('')).join(''));
}
